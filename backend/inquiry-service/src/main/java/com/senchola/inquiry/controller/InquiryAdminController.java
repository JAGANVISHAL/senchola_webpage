package com.senchola.inquiry.controller;

import com.senchola.inquiry.entity.ConsultationRequest;
import com.senchola.inquiry.entity.CookieConsentRecord;
import com.senchola.inquiry.entity.JobApplication;
import com.senchola.inquiry.entity.RefundRequest;
import com.senchola.inquiry.repository.ConsultationRequestRepository;
import com.senchola.inquiry.repository.CookieConsentRepository;
import com.senchola.inquiry.repository.JobApplicationRepository;
import com.senchola.inquiry.repository.RefundRequestRepository;
import com.senchola.inquiry.service.EmailNotificationService;
import com.senchola.inquiry.service.ExcelWorkbookBuilder;
import com.senchola.inquiry.service.GoogleSheetsSyncService;
import com.senchola.inquiry.service.SecureFileStorageService;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

@RestController
@RequestMapping("/api/inquiries/admin")
public class InquiryAdminController {

    private static final Set<String> INLINE_PREVIEW_EXTENSIONS = Set.of("pdf", "png", "jpg", "jpeg");
    private static final MediaType XLSX_MEDIA_TYPE =
            MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    private static final DateTimeFormatter EXPORT_TIME_FMT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd hh:mm:ss a z", Locale.ENGLISH).withZone(ZoneId.of("Asia/Kolkata"));

    private final ConsultationRequestRepository consultationRepo;
    private final JobApplicationRepository jobAppRepo;
    private final RefundRequestRepository refundRepo;
    private final CookieConsentRepository consentRepo;
    private final SecureFileStorageService storageService;
    private final EmailNotificationService emailService;
    private final GoogleSheetsSyncService sheetsSyncService;

    public InquiryAdminController(
            ConsultationRequestRepository consultationRepo,
            JobApplicationRepository jobAppRepo,
            RefundRequestRepository refundRepo,
            CookieConsentRepository consentRepo,
            SecureFileStorageService storageService,
            EmailNotificationService emailService,
            GoogleSheetsSyncService sheetsSyncService
    ) {
        this.consultationRepo = consultationRepo;
        this.jobAppRepo = jobAppRepo;
        this.refundRepo = refundRepo;
        this.consentRepo = consentRepo;
        this.storageService = storageService;
        this.emailService = emailService;
        this.sheetsSyncService = sheetsSyncService;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        List<ConsultationRequest> consultations = consultationRepo.findAllByOrderByCreatedAtDesc();
        List<JobApplication> jobApplications = jobAppRepo.findAllByOrderByCreatedAtDesc();
        List<RefundRequest> refundRequests = refundRepo.findAllByOrderByCreatedAtDesc();
        List<CookieConsentRecord> cookieConsents = consentRepo.findAllByOrderByConsentedAtDesc();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("consultations", consultations);
        result.put("jobApplications", jobApplications);
        result.put("refundRequests", refundRequests);
        result.put("cookieConsents", cookieConsents);
        result.put("counts", Map.of(
                "consultations", consultations.size(),
                "jobApplications", jobApplications.size(),
                "refundRequests", refundRequests.size(),
                "cookieConsents", cookieConsents.size()
        ));
        result.put("mailStatus", Map.of(
                "enabled", emailService.isMailEnabled(),
                "configured", emailService.isConfigured(),
                "recipient", emailService.getAdminToAddress()
        ));
        result.put("sheetsStatus", sheetsSyncService.getStatusSummary());
        return result;
    }

    @GetMapping("/consultations/export")
    public ResponseEntity<byte[]> exportConsultations(@RequestParam(defaultValue = "xlsx") String format) {
        List<String> headers = List.of(
                "Ref ID", "Client Name", "Email", "Phone", "Submitted Date & Time", "Project Brief", "Attachment", "Status"
        );
        List<List<String>> rows = new ArrayList<>();
        for (ConsultationRequest req : consultationRepo.findAllByOrderByCreatedAtDesc()) {
            rows.add(List.of(
                    nonNull(req.getReferenceId()),
                    nonNull(req.getName()),
                    nonNull(req.getEmail()),
                    nonNull(req.getPhone()),
                    req.getCreatedAt() != null ? EXPORT_TIME_FMT.format(req.getCreatedAt()) : "",
                    nonNull(req.getProjectBrief()),
                    nonNull(req.getAttachmentOriginalName()),
                    nonNull(req.getStatus())
            ));
        }
        return exportWorkbookResponse("senchola-consultations", "Consultations", headers, rows, format);
    }

    @GetMapping("/job-applications/export")
    public ResponseEntity<byte[]> exportJobApplications(@RequestParam(defaultValue = "xlsx") String format) {
        List<String> headers = List.of(
                "Application Ref", "Position", "Full Name", "Email", "Mobile Number",
                "Degree", "College Name", "Experience", "Resume File", "Status", "Submitted Date & Time"
        );
        List<List<String>> rows = new ArrayList<>();
        for (JobApplication app : jobAppRepo.findAllByOrderByCreatedAtDesc()) {
            rows.add(List.of(
                    nonNull(app.getApplicationRef()),
                    nonNull(app.getJobTitle()),
                    nonNull(app.getFullName()),
                    nonNull(app.getEmail()),
                    nonNull(app.getPhone()),
                    nonNull(app.getDegree()),
                    nonNull(app.getCollegeName()),
                    nonNull(app.getExperience()),
                    nonNull(app.getResumeOriginalName()),
                    nonNull(app.getStatus()),
                    app.getCreatedAt() != null ? EXPORT_TIME_FMT.format(app.getCreatedAt()) : ""
            ));
        }
        return exportWorkbookResponse(sheetsSyncService.getSheetName(), sheetsSyncService.getSheetName(), headers, rows, format);
    }

    private ResponseEntity<byte[]> exportWorkbookResponse(
            String fileBase,
            String sheetTitle,
            List<String> headers,
            List<List<String>> rows,
            String format
    ) {
        boolean csv = "csv".equalsIgnoreCase(format);
        try {
            byte[] payload = csv
                    ? ExcelWorkbookBuilder.buildCsv(headers, rows)
                    : ExcelWorkbookBuilder.buildXlsx(sheetTitle, headers, rows);
            MediaType contentType = csv ? MediaType.parseMediaType("text/csv; charset=UTF-8") : XLSX_MEDIA_TYPE;
            String ext = csv ? ".csv" : ".xlsx";
            ContentDisposition disp = ContentDisposition.attachment()
                    .filename(fileBase + ext, StandardCharsets.UTF_8)
                    .build();
            return ResponseEntity.ok()
                    .contentType(contentType)
                    .header(HttpHeaders.CONTENT_DISPOSITION, disp.toString())
                    .header(HttpHeaders.CACHE_CONTROL, "no-store")
                    .body(payload);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not build spreadsheet export.");
        }
    }

    private static String nonNull(String s) {
        return s == null ? "" : s;
    }

    /** Streams a stored consultation attachment directly from DB (or legacy fallback path). */
    @GetMapping("/consultations/{id}/attachment")
    public ResponseEntity<Resource> viewConsultationAttachment(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean download
    ) {
        ConsultationRequest req = consultationRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Consultation not found: " + id));
        return serveStoredAttachment(req.getAttachmentData(), req.getAttachmentStorageName(), req.getAttachmentOriginalName(), download);
    }

    /** Streams a stored applicant resume directly from DB (or legacy fallback path). */
    @GetMapping("/job-applications/{id}/resume")
    public ResponseEntity<Resource> viewJobApplicationResume(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean download
    ) {
        JobApplication app = jobAppRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found: " + id));
        return serveStoredAttachment(app.getResumeData(), app.getResumeStorageName(), app.getResumeOriginalName(), download);
    }

    private ResponseEntity<Resource> serveStoredAttachment(
            byte[] data,
            String storageName,
            String originalName,
            boolean download
    ) {
        Resource resource;
        String displayName;
        if (data != null && data.length > 0) {
            resource = new ByteArrayResource(data);
            displayName = (originalName == null || originalName.isBlank()) ? "attachment" : originalName;
        } else {
            Path file = storageService.resolveStoredPath(storageName);
            if (file == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Attachment file not found.");
            }
            resource = new FileSystemResource(file);
            displayName = (originalName == null || originalName.isBlank()) ? file.getFileName().toString() : originalName;
        }

        String ext = extractExtension(displayName);
        MediaType mediaType = resolveMediaType(ext);
        boolean inline = !download && INLINE_PREVIEW_EXTENSIONS.contains(ext);
        ContentDisposition disposition = (inline ? ContentDisposition.inline() : ContentDisposition.attachment())
                .filename(displayName, StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; object-src 'self'; frame-ancestors 'self'")
                .body(resource);
    }

    private static String extractExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        return dot >= 0 ? filename.substring(dot + 1).toLowerCase(Locale.ENGLISH) : "";
    }

    private static MediaType resolveMediaType(String ext) {
        return switch (ext) {
            case "pdf" -> MediaType.APPLICATION_PDF;
            case "png" -> MediaType.IMAGE_PNG;
            case "jpg", "jpeg" -> MediaType.IMAGE_JPEG;
            case "txt" -> MediaType.TEXT_PLAIN;
            case "doc" -> MediaType.parseMediaType("application/msword");
            case "docx" -> MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
            case "zip" -> MediaType.parseMediaType("application/zip");
            default -> MediaType.APPLICATION_OCTET_STREAM;
        };
    }

    @RequestMapping(value = "/refund-requests/{ticketId}/status", method = {RequestMethod.PATCH, RequestMethod.POST})
    public RefundRequest updateRefundStatus(
            @PathVariable String ticketId,
            @RequestBody Map<String, String> body
    ) {
        RefundRequest rr = refundRepo.findByTicketId(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Refund ticket not found: " + ticketId));
        String status = body.getOrDefault("status", rr.getStatus()).trim().toUpperCase();
        if (!List.of("PENDING_REVIEW", "APPROVED", "PROCESSED", "REJECTED").contains(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid refund status: " + status);
        }
        rr.setStatus(status);
        if (body.containsKey("resolutionNotes")) {
            String notes = body.get("resolutionNotes");
            if (notes != null) {
                String cleanNotes = notes.replaceAll("[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]", "").trim();
                String lower = cleanNotes.toLowerCase(Locale.ENGLISH);
                if (lower.contains("<script") || lower.contains("javascript:") || lower.contains("${jndi:")) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Disallowed content in resolutionNotes.");
                }
                rr.setResolutionNotes(cleanNotes.length() > 3000 ? cleanNotes.substring(0, 3000) : cleanNotes);
            } else {
                rr.setResolutionNotes("");
            }
        }
        rr.setUpdatedAt(Instant.now());
        return refundRepo.save(rr);
    }

    @RequestMapping(value = "/consultations/{id}/status", method = {RequestMethod.PATCH, RequestMethod.POST})
    public ConsultationRequest updateConsultationStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        ConsultationRequest req = consultationRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Consultation not found: " + id));
        String status = body.getOrDefault("status", req.getStatus()).trim().toUpperCase(Locale.ENGLISH);
        if (!List.of("NEW", "IN_REVIEW", "CONTACTED", "ARCHIVED").contains(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid consultation status: " + status);
        }
        req.setStatus(status);
        return consultationRepo.save(req);
    }

    @PostMapping("/consultations/batch-delete")
    @Transactional
    public Map<String, Object> batchDeleteConsultations(@RequestBody Map<String, List<Long>> body) {
        int deleted = deleteEntitiesByIds(consultationRepo, body != null ? body.get("ids") : null);
        return Map.of("deleted", deleted);
    }

    @PostMapping("/job-applications/batch-delete")
    @Transactional
    public Map<String, Object> batchDeleteJobApplications(@RequestBody Map<String, List<Long>> body) {
        int deleted = deleteEntitiesByIds(jobAppRepo, body != null ? body.get("ids") : null);
        return Map.of("deleted", deleted);
    }

    private static final int MAX_BATCH_DELETE = 500;

    private static <T> int deleteEntitiesByIds(JpaRepository<T, Long> repo, List<Long> ids) {
        if (ids == null || ids.isEmpty()) return 0;
        List<Long> cleanIds = ids.stream().filter(Objects::nonNull).distinct().toList();
        if (cleanIds.isEmpty()) return 0;
        if (cleanIds.size() > MAX_BATCH_DELETE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Batch delete limit exceeded (max " + MAX_BATCH_DELETE + ").");
        }
        List<T> matching = repo.findAllById(cleanIds);
        if (matching.isEmpty()) return 0;
        repo.deleteAllInBatch(matching);
        return matching.size();
    }

    @PostMapping("/google-sheets/config")
    public Map<String, Object> saveGoogleSheetsConfig(@RequestBody Map<String, String> body) {
        String webhookUrl = body != null ? body.get("webhookUrl") : null;
        String consultUrl = body != null ? body.get("consultationsSheetUrl") : null;
        String candUrl = body != null ? body.get("candidatesSheetUrl") : null;
        sheetsSyncService.saveConfig(webhookUrl, consultUrl, candUrl);
        return sheetsSyncService.getStatusSummary();
    }

    @PostMapping("/google-sheets/sync")
    public Map<String, Object> syncToGoogleSheets(@RequestParam(defaultValue = "job-applications") String target) {
        GoogleSheetsSyncService.BatchSyncResult res = "consultations".equalsIgnoreCase(target)
                ? sheetsSyncService.syncAllConsultations(consultationRepo.findAllByOrderByCreatedAtDesc())
                : sheetsSyncService.syncAllCandidates(jobAppRepo.findAllByOrderByCreatedAtDesc());
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("synced", res.synced());
        out.put("sheetUrl", res.sheetUrl());
        out.put("rowCount", res.rowCount());
        out.put("detail", res.detail());
        return out;
    }

    @RequestMapping(value = "/job-applications/{id}/status", method = {RequestMethod.PATCH, RequestMethod.POST})
    public JobApplication updateJobApplicationStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        JobApplication app = jobAppRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found: " + id));
        String status = body.getOrDefault("status", app.getStatus()).trim().toUpperCase();
        if (!List.of("RECEIVED", "REVIEWING", "SHORTLISTED", "HIRED", "REJECTED").contains(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid job application status: " + status);
        }
        app.setStatus(status);
        return jobAppRepo.save(app);
    }
}
