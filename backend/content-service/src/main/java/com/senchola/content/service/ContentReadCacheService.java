package com.senchola.content.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.senchola.content.entity.BlogPost;
import com.senchola.content.entity.JobOpening;
import com.senchola.content.entity.SitePage;
import com.senchola.content.repository.BlogPostRepository;
import com.senchola.content.repository.JobOpeningRepository;
import com.senchola.content.repository.SitePageRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * Thread-safe, stampede-protected in-memory read cache for high-concurrency public content reads.
 * Any CMS page or job opening write invalidates cached snapshots immediately.
 */
@Service
public class ContentReadCacheService {

    private static final Duration CACHE_TTL = Duration.ofMinutes(5);

    private final SitePageRepository pageRepo;
    private final BlogPostRepository blogRepo;
    private final JobOpeningRepository jobRepo;
    private final ObjectMapper objectMapper;

    private final Object reloadLock = new Object();
    private volatile CachedLists cachedLists;
    private volatile String cachedSitemapXml;
    private volatile Instant expiresAt = Instant.EPOCH;

    private final ConcurrentMap<String, Map<String, Object>> pageBySlugCache = new ConcurrentHashMap<>();
    private final ConcurrentMap<String, Map<String, Object>> blogBySlugCache = new ConcurrentHashMap<>();

    public ContentReadCacheService(
            SitePageRepository pageRepo,
            BlogPostRepository blogRepo,
            JobOpeningRepository jobRepo,
            ObjectMapper objectMapper
    ) {
        this.pageRepo = pageRepo;
        this.blogRepo = blogRepo;
        this.jobRepo = jobRepo;
        this.objectMapper = objectMapper;
    }

    public List<Map<String, Object>> getPages(String category, String query) {
        List<Map<String, Object>> allPages = ensureSnapshot().pages();
        String cat = category == null ? "" : category.trim().toLowerCase(Locale.ROOT);
        String q = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        if (cat.isEmpty() && q.isEmpty()) {
            return allPages;
        }
        List<Map<String, Object>> filtered = new ArrayList<>();
        for (Map<String, Object> summary : allPages) {
            if (!cat.isEmpty() && !cat.equals(summary.get("category"))) {
                continue;
            }
            if (!q.isEmpty()) {
                String title = String.valueOf(summary.getOrDefault("title", "")).toLowerCase(Locale.ROOT);
                String slug = String.valueOf(summary.getOrDefault("slug", "")).toLowerCase(Locale.ROOT);
                if (!title.contains(q) && !slug.contains(q)) {
                    continue;
                }
            }
            filtered.add(summary);
        }
        return filtered;
    }

    public Map<String, Object> getPageBySlug(String slug) {
        ensureFreshWindow();
        return pageBySlugCache.computeIfAbsent(slug, key -> {
            SitePage page = pageRepo.findBySlug(key)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Page not found: " + key));
            return toPageDetailDto(page);
        });
    }

    public List<Map<String, Object>> getBlogs() {
        return ensureSnapshot().blogs();
    }

    public Map<String, Object> getBlogBySlug(String slug) {
        ensureFreshWindow();
        return blogBySlugCache.computeIfAbsent(slug, key -> {
            BlogPost post = blogRepo.findBySlug(key)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blog not found: " + key));
            return toBlogDto(post);
        });
    }

    public List<Map<String, Object>> getActiveJobs() {
        return ensureSnapshot().activeJobs();
    }

    public Map<String, Long> getStats() {
        return ensureSnapshot().stats();
    }

    public String getSitemapXml(String baseUrl) {
        CachedLists snapshot = ensureSnapshot();
        String existing = cachedSitemapXml;
        if (existing != null) {
            return existing;
        }
        synchronized (reloadLock) {
            if (cachedSitemapXml != null) {
                return cachedSitemapXml;
            }
            String built = buildSitemapXml(baseUrl, snapshot);
            cachedSitemapXml = built;
            return built;
        }
    }

    public void invalidateAll() {
        synchronized (reloadLock) {
            cachedLists = null;
            cachedSitemapXml = null;
            expiresAt = Instant.EPOCH;
            pageBySlugCache.clear();
            blogBySlugCache.clear();
        }
    }

    public static Map<String, Object> toJobDto(JobOpening j, boolean includeAdminFields) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", includeAdminFields ? j.getId() : (j.getWpId() != null ? j.getWpId() : j.getId()));
        dto.put("title", j.getTitle());
        dto.put("slug", j.getSlug());
        dto.put("date", j.getPublishedDate());
        dto.put("department", j.getDepartment());
        dto.put("location", j.getLocation());
        dto.put("employmentType", j.getEmploymentType());
        dto.put("description", j.getDescription());
        if (includeAdminFields) {
            dto.put("wpId", j.getWpId());
            dto.put("active", j.isActive());
        }
        return Collections.unmodifiableMap(dto);
    }

    private void ensureFreshWindow() {
        if (Instant.now().isAfter(expiresAt)) {
            ensureSnapshot();
        }
    }

    private CachedLists ensureSnapshot() {
        CachedLists current = cachedLists;
        Instant now = Instant.now();
        if (current != null && now.isBefore(expiresAt)) {
            return current;
        }
        synchronized (reloadLock) {
            now = Instant.now();
            if (cachedLists != null && now.isBefore(expiresAt)) {
                return cachedLists;
            }
            pageBySlugCache.clear();
            blogBySlugCache.clear();
            cachedSitemapXml = null;

            List<SitePage> pageEntities = pageRepo.findByPublishedTrueOrderByTitleAsc();
            List<Map<String, Object>> pageSummaries = new ArrayList<>(pageEntities.size());
            for (SitePage p : pageEntities) {
                pageSummaries.add(toPageSummaryDto(p));
            }

            List<BlogPost> blogEntities = blogRepo.findAll();
            List<Map<String, Object>> blogDtos = new ArrayList<>(blogEntities.size());
            for (BlogPost b : blogEntities) {
                Map<String, Object> dto = toBlogDto(b);
                blogDtos.add(dto);
                if (b.getSlug() != null) {
                    blogBySlugCache.put(b.getSlug(), dto);
                }
            }

            List<JobOpening> activeJobEntities = jobRepo.findByActiveTrueOrderByIdAsc();
            List<Map<String, Object>> activeJobDtos = new ArrayList<>(activeJobEntities.size());
            for (JobOpening j : activeJobEntities) {
                activeJobDtos.add(toJobDto(j, false));
            }

            Map<String, Long> statsMap = Map.of(
                    "pages", pageRepo.count(),
                    "blogs", blogRepo.count(),
                    "jobs", jobRepo.count()
            );

            CachedLists fresh = new CachedLists(
                    Collections.unmodifiableList(pageSummaries),
                    Collections.unmodifiableList(blogDtos),
                    Collections.unmodifiableList(activeJobDtos),
                    statsMap
            );
            cachedLists = fresh;
            expiresAt = now.plus(CACHE_TTL);
            return fresh;
        }
    }

    private Map<String, Object> toPageSummaryDto(SitePage p) {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("id", p.getWpId() != null ? p.getWpId() : p.getId());
        summary.put("title", p.getTitle());
        summary.put("slug", p.getSlug());
        summary.put("category", p.getCategory());
        summary.put("seoTitle", p.getSeoTitle());
        summary.put("seoDescription", p.getSeoDescription());
        summary.put("featuredImage", p.getFeaturedImage());
        return Collections.unmodifiableMap(summary);
    }

    private Map<String, Object> toPageDetailDto(SitePage page) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", page.getWpId() != null ? page.getWpId() : page.getId());
        dto.put("title", page.getTitle());
        dto.put("slug", page.getSlug());
        dto.put("category", page.getCategory());
        dto.put("seoTitle", page.getSeoTitle());
        dto.put("seoDescription", page.getSeoDescription());
        dto.put("featuredImage", page.getFeaturedImage());
        dto.put("mediaUrls", parseJsonList(page.getMediaUrlsJson()));
        dto.put("blocks", parseJsonList(page.getBlocksJson()));
        return Collections.unmodifiableMap(dto);
    }

    private Map<String, Object> toBlogDto(BlogPost b) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", b.getWpId() != null ? b.getWpId() : b.getId());
        dto.put("title", b.getTitle());
        dto.put("slug", b.getSlug());
        dto.put("kind", b.getKind());
        dto.put("date", b.getPublishedDate());
        dto.put("excerpt", b.getExcerpt());
        dto.put("seoTitle", b.getSeoTitle());
        dto.put("seoDescription", b.getSeoDescription());
        dto.put("featuredImage", b.getFeaturedImage());
        dto.put("content", b.getContent());
        return Collections.unmodifiableMap(dto);
    }

    private List<Object> parseJsonList(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return Collections.unmodifiableList(objectMapper.readValue(json, new TypeReference<>() {}));
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private static String buildSitemapXml(String baseUrl, CachedLists snapshot) {
        StringBuilder sb = new StringBuilder(4096);
        sb.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        sb.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");

        List<String> coreRoutes = List.of(
                "/", "/company", "/contact", "/career", "/job-application", "/blog",
                "/services", "/solutions", "/technologies", "/industries",
                "/privacy-policy", "/cookie-policy", "/refund-policy"
        );
        for (String route : coreRoutes) {
            appendUrl(sb, baseUrl + route, route.equals("/") ? "1.0" : "0.85");
        }
        for (Map<String, Object> page : snapshot.pages()) {
            appendUrl(sb, baseUrl + "/page/" + escapeXml(String.valueOf(page.get("slug"))), "0.75");
        }
        for (Map<String, Object> post : snapshot.blogs()) {
            appendUrl(sb, baseUrl + "/blog/" + escapeXml(String.valueOf(post.get("slug"))), "0.70");
        }

        sb.append("</urlset>");
        return sb.toString();
    }

    private static void appendUrl(StringBuilder sb, String loc, String priority) {
        sb.append("  <url>\n")
                .append("    <loc>").append(loc).append("</loc>\n")
                .append("    <priority>").append(priority).append("</priority>\n")
                .append("  </url>\n");
    }

    private static String escapeXml(String s) {
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }

    private record CachedLists(
            List<Map<String, Object>> pages,
            List<Map<String, Object>> blogs,
            List<Map<String, Object>> activeJobs,
            Map<String, Long> stats
    ) {}
}
