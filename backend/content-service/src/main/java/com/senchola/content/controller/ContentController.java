package com.senchola.content.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.senchola.content.entity.JobOpening;
import com.senchola.content.entity.SitePage;
import com.senchola.content.repository.JobOpeningRepository;
import com.senchola.content.repository.SitePageRepository;
import com.senchola.content.service.ContentReadCacheService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/content")
public class ContentController {

    private static final CacheControl PUBLIC_READ_CACHE =
            CacheControl.maxAge(60, TimeUnit.SECONDS).cachePublic().staleWhileRevalidate(300, TimeUnit.SECONDS);

    private final SitePageRepository pageRepo;
    private final JobOpeningRepository jobRepo;
    private final ObjectMapper objectMapper;
    private final ContentReadCacheService cacheService;

    public ContentController(
            SitePageRepository pageRepo,
            JobOpeningRepository jobRepo,
            ObjectMapper objectMapper,
            ContentReadCacheService cacheService
    ) {
        this.pageRepo = pageRepo;
        this.jobRepo = jobRepo;
        this.objectMapper = objectMapper;
        this.cacheService = cacheService;
    }

    @GetMapping("/pages")
    public ResponseEntity<List<Map<String, Object>>> listPages(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q
    ) {
        return cachedOk(cacheService.getPages(category, q));
    }

    @GetMapping("/pages/{slug}")
    public ResponseEntity<Map<String, Object>> getPageBySlug(@PathVariable String slug) {
        return cachedOk(cacheService.getPageBySlug(slug));
    }

    @PostMapping("/pages")
    public ResponseEntity<Map<String, Object>> createOrUpdatePage(@Valid @RequestBody PageCreateRequest req) {
        String normalizedSlug = req.slug().trim().toLowerCase().replaceAll("[^a-z0-9-]+", "-");
        if (normalizedSlug.length() > 140 || normalizedSlug.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid page slug.");
        }
        SitePage page = pageRepo.findBySlug(normalizedSlug).orElseGet(SitePage::new);
        page.setTitle(req.title().trim());
        page.setSlug(normalizedSlug);
        page.setCategory(req.category() != null && !req.category().isBlank() ? req.category().trim().toLowerCase() : "services");
        page.setSeoTitle(req.seoTitle() != null && !req.seoTitle().isBlank() ? req.seoTitle().trim() : req.title().trim() + " | Senchola Technology Solutions");
        page.setSeoDescription(req.seoDescription() != null ? req.seoDescription().trim() : "");
        String img = req.featuredImage() != null ? req.featuredImage().trim() : "";
        String imgLower = img.toLowerCase(Locale.ENGLISH);
        if (imgLower.startsWith("javascript:") || imgLower.startsWith("vbscript:") || imgLower.startsWith("data:text/html")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Disallowed featuredImage URI scheme.");
        }
        String body = req.bodyText() != null ? req.bodyText() : "";
        String bodyLower = body.toLowerCase(Locale.ENGLISH);
        if (bodyLower.contains("<script")
                || bodyLower.contains("<iframe")
                || bodyLower.contains("<object")
                || bodyLower.contains("<embed")
                || bodyLower.contains("javascript:")
                || bodyLower.contains("vbscript:")
                || bodyLower.contains("data:text/html")
                || bodyLower.contains("${jndi:")
                || bodyLower.contains("onerror=")
                || bodyLower.contains("onload=")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Disallowed script or injection payload in page body.");
        }
        page.setFeaturedImage(img);
        try {
            List<Map<String, Object>> blocks = List.of(
                    Map.of("type", "heading", "text", req.title().trim()),
                    Map.of("type", "text", "text", body)
            );
            page.setBlocksJson(objectMapper.writeValueAsString(blocks));
            if (page.getMediaUrlsJson() == null) {
                page.setMediaUrlsJson("[]");
            }
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid page block data");
        }
        page.setPublished(true);
        page.setUpdatedAt(Instant.now());
        SitePage saved = pageRepo.save(page);
        cacheService.invalidateAll();
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id", saved.getId(),
                "slug", saved.getSlug(),
                "title", saved.getTitle()
        ));
    }

    @GetMapping("/blogs")
    public ResponseEntity<List<Map<String, Object>>> listBlogs() {
        return cachedOk(cacheService.getBlogs());
    }

    @GetMapping("/blogs/{slug}")
    public ResponseEntity<Map<String, Object>> getBlogBySlug(@PathVariable String slug) {
        return cachedOk(cacheService.getBlogBySlug(slug));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<Map<String, Object>>> listJobs() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore().mustRevalidate())
                .header("Pragma", "no-cache")
                .body(cacheService.getActiveJobs());
    }

    @GetMapping("/admin/jobs")
    public List<Map<String, Object>> listAdminJobs() {
        List<JobOpening> jobs = jobRepo.findAllByOrderByIdAsc();
        List<Map<String, Object>> out = new ArrayList<>(jobs.size());
        for (JobOpening j : jobs) {
            out.add(ContentReadCacheService.toJobDto(j, true));
        }
        return out;
    }

    @PostMapping("/jobs")
    public ResponseEntity<Map<String, Object>> createJob(@Valid @RequestBody JobUpsertRequest req) {
        JobOpening job = new JobOpening();
        applyJobRequest(job, req, true);
        job.setPublishedDate(Instant.now().toString());
        JobOpening saved = jobRepo.save(job);
        cacheService.invalidateAll();
        return ResponseEntity.status(HttpStatus.CREATED).body(ContentReadCacheService.toJobDto(saved, true));
    }

    @PutMapping("/jobs/{id}")
    public ResponseEntity<Map<String, Object>> updateJob(
            @PathVariable Long id,
            @Valid @RequestBody JobUpsertRequest req
    ) {
        JobOpening job = jobRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job opening not found: " + id));
        applyJobRequest(job, req, false);
        JobOpening saved = jobRepo.save(job);
        cacheService.invalidateAll();
        return ResponseEntity.ok(ContentReadCacheService.toJobDto(saved, true));
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<Map<String, Object>> deleteJob(@PathVariable Long id) {
        JobOpening job = jobRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job opening not found: " + id));
        jobRepo.delete(job);
        cacheService.invalidateAll();
        return ResponseEntity.ok(Map.of("deleted", true, "id", id));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> stats() {
        return cachedOk(cacheService.getStats());
    }

    private static <T> ResponseEntity<T> cachedOk(T body) {
        return ResponseEntity.ok()
                .cacheControl(PUBLIC_READ_CACHE)
                .body(body);
    }

    private void applyJobRequest(JobOpening job, JobUpsertRequest req, boolean creating) {
        job.setTitle(req.title().trim());
        job.setDepartment(req.department().trim());
        job.setLocation(req.location().trim());
        job.setEmploymentType(req.employmentType().trim());
        job.setDescription(req.description() != null ? req.description().trim() : "");
        if (creating) {
            job.setActive(req.active() == null || req.active());
            job.setSlug(buildUniqueJobSlug(req.slug(), req.title(), null));
        } else {
            if (req.active() != null) {
                job.setActive(req.active());
            }
            if ((req.slug() != null && !req.slug().isBlank()) || job.getSlug() == null || job.getSlug().isBlank()) {
                job.setSlug(buildUniqueJobSlug(req.slug(), req.title(), job.getId()));
            }
        }
    }

    private String buildUniqueJobSlug(String rawSlug, String title, Long currentId) {
        String source = (rawSlug != null && !rawSlug.isBlank()) ? rawSlug : title;
        String base = source.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        if (base.isEmpty()) {
            base = "job-opening";
        }
        if (base.length() > 200) {
            base = base.substring(0, 200);
        }
        String candidate = base;
        int suffix = 2;
        while (true) {
            Optional<JobOpening> existing = jobRepo.findBySlug(candidate);
            if (existing.isEmpty() || (currentId != null && currentId.equals(existing.get().getId()))) {
                return candidate;
            }
            candidate = base + "-" + suffix++;
        }
    }

    public record PageCreateRequest(
            @NotBlank String title,
            @NotBlank String slug,
            String category,
            String seoTitle,
            String seoDescription,
            String featuredImage,
            String bodyText
    ) {}

    public record JobUpsertRequest(
            @NotBlank String title,
            String slug,
            @NotBlank String department,
            @NotBlank String location,
            @NotBlank String employmentType,
            String description,
            Boolean active
    ) {}
}
