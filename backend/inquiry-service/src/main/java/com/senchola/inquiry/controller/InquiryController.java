package com.senchola.inquiry.controller;

import com.senchola.inquiry.entity.ConsultationRequest;
import com.senchola.inquiry.entity.JobApplication;
import com.senchola.inquiry.entity.RefundRequest;
import com.senchola.inquiry.repository.ConsultationRequestRepository;
import com.senchola.inquiry.repository.JobApplicationRepository;
import com.senchola.inquiry.repository.RefundRequestRepository;
import com.senchola.inquiry.service.AsyncNotificationDispatcher;
import com.senchola.inquiry.service.EmailNotificationService;
import com.senchola.inquiry.service.GoogleSheetsSyncService;
import com.senchola.inquiry.service.SecureFileStorageService;
import com.senchola.inquiry.service.SecureFileStorageService.StoredFile;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {

    private static final Pattern DISALLOWED_EVENT_ATTR = Pattern.compile("\\bon[a-z]{2,18}\\s*=", Pattern.CASE_INSENSITIVE);
    private static final Pattern TICKET_ID_PATTERN = Pattern.compile("^[A-Za-z0-9-]{4,40}$");
    private static final Set<String> CONSULTATION_EXTS = Set.of("pdf", "doc", "docx", "txt", "png", "jpg", "jpeg", "zip");
    private static final Set<String> RESUME_EXTS = Set.of("pdf", "doc", "docx");

    private final ConsultationRequestRepository consultationRepo;
    private final JobApplicationRepository jobAppRepo;
    private final RefundRequestRepository refundRepo;
    private final SecureFileStorageService storageService;
    private final EmailNotificationService emailService;
    private final GoogleSheetsSyncService sheetsSyncService;
    private final AsyncNotificationDispatcher asyncDispatcher;
    private final boolean sendJobApplicationMail;
    private final boolean sendRefundMail;

    public InquiryController(
            ConsultationRequestRepository consultationRepo,
            JobApplicationRepository jobAppRepo,
            RefundRequestRepository refundRepo,
            SecureFileStorageService storageService,
            EmailNotificationService emailService,
            GoogleSheetsSyncService sheetsSyncService,
            AsyncNotificationDispatcher asyncDispatcher,
            @Value("${app.mail.job-applications-enabled:false}") boolean sendJobApplicationMail,
            @Value("${app.mail.refund-requests-enabled:false}") boolean sendRefundMail
    ) {
        this.consultationRepo = consultationRepo;
        this.jobAppRepo = jobAppRepo;
        this.refundRepo = refundRepo;
        this.storageService = storageService;
        this.emailService = emailService;
        this.sheetsSyncService = sheetsSyncService;
        this.asyncDispatcher = asyncDispatcher;
        this.sendJobApplicationMail = sendJobApplicationMail;
        this.sendRefundMail = sendRefundMail;
    }

    @PostMapping(value = "/consultations", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> submitConsultation(
            @RequestParam String name,
            @RequestParam String email,
            @RequestParam String phone,
            @RequestParam String projectBrief,
            @RequestParam(required = false) MultipartFile attachment
    ) {
        if (name == null || name.trim().length() < 2 || name.trim().length() > 150) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name must be between 2 and 150 characters.");
        }
        if (email == null || email.trim().length() > 180 || !email.trim().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid email address is required.");
        }
        if (phone == null || !phone.trim().matches("^[+\\d\\s()-]{7,20}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid phone number is required.");
        }
        if (projectBrief == null || projectBrief.trim().length() < 10 || projectBrief.trim().length() > 5000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Project brief must be between 10 and 5000 characters.");
        }

        StoredFile stored = storageService.store(attachment, CONSULTATION_EXTS);
        String safeName = sanitizeUserText(name, "Name");
        String safeEmail = sanitizeUserText(email, "Email");
        String safePhone = sanitizeUserText(phone, "Phone");
        String safeBrief = sanitizeUserText(projectBrief, "Project brief");
        String refId = "SC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        ConsultationRequest req = new ConsultationRequest();
        req.setReferenceId(refId);
        req.setName(safeName);
        req.setEmail(safeEmail);
        req.setPhone(safePhone);
        req.setProjectBrief(safeBrief);
        if (stored != null) {
            req.setAttachmentOriginalName(stored.originalName());
            req.setAttachmentData(stored.data());
            req.setAttachmentSize(stored.sizeBytes());
        }
        req.setStatus("NEW");
        req.setCreatedAt(Instant.now());
        consultationRepo.save(req);

        boolean mailQueued = emailService.isConfigured();
        if (mailQueued) {
            asyncDispatcher.dispatchConsultationEmail(req, stored);
        }
        String msg = mailQueued
                ? "Thank you, " + req.getName() + "! Your consultation request (Ref #" + refId
                  + ") has been saved and emailed to our team. We will respond within 8 business hours."
                : "Thank you, " + req.getName() + "! Your consultation request (Ref #" + refId
                  + ") has been saved to our database. Our team will respond within 8 business hours.";

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "referenceId", refId,
                "status", req.getStatus(),
                "emailSent", mailQueued,
                "emailStatus", mailQueued ? "QUEUED_ASYNC" : "NOT_CONFIGURED",
                "message", msg
        ));
    }

    @PostMapping(value = "/job-applications", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> submitJobApplication(
            @RequestParam(required = false) String jobId,
            @RequestParam String jobTitle,
            @RequestParam String fullName,
            @RequestParam String email,
            @RequestParam(required = false, defaultValue = "") String phone,
            @RequestParam(required = false, defaultValue = "") String degree,
            @RequestParam(required = false, defaultValue = "") String collegeName,
            @RequestParam(required = false, defaultValue = "") String experience,
            @RequestParam(required = false, defaultValue = "") String coverNote,
            @RequestParam(required = false) MultipartFile resume
    ) {
        if (fullName == null || fullName.trim().length() < 2 || fullName.trim().length() > 150) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name must be between 2 and 150 characters.");
        }
        if (email == null || email.trim().length() > 180 || !email.trim().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid email address is required.");
        }
        if (jobTitle == null || jobTitle.isBlank() || jobTitle.trim().length() > 200) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Job title must be between 1 and 200 characters.");
        }
        if (degree != null && degree.trim().length() > 160) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Degree exceeds 160 characters.");
        }
        if (collegeName != null && collegeName.trim().length() > 240) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "College name exceeds 240 characters.");
        }
        if (experience != null && experience.trim().length() > 80) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Experience exceeds 80 characters.");
        }
        if (coverNote != null && coverNote.trim().length() > 5000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cover note exceeds 5000 characters.");
        }

        StoredFile stored = storageService.store(resume, RESUME_EXTS);
        String safeTitle = sanitizeUserText(jobTitle, "Job title");
        String safeFullName = sanitizeUserText(fullName, "Full name");
        String safeEmail = sanitizeUserText(email, "Email");
        String safePhone = sanitizeOptionalText(phone, 40, "Phone");
        String safeDegree = sanitizeOptionalText(degree, 160, "Degree");
        String safeCollege = sanitizeOptionalText(collegeName, 240, "College name");
        String safeExp = sanitizeOptionalText(experience, 80, "Experience");
        String safeCover = sanitizeOptionalText(coverNote, 5000, "Cover note");
        String appRef = "JOB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        JobApplication app = new JobApplication();
        app.setApplicationRef(appRef);
        app.setJobId(jobId != null ? sanitizeOptionalText(jobId, 40, "Job ID") : "");
        app.setJobTitle(safeTitle);
        app.setFullName(safeFullName);
        app.setEmail(safeEmail);
        app.setPhone(safePhone);
        app.setDegree(safeDegree);
        app.setCollegeName(safeCollege);
        app.setExperience(safeExp);
        app.setCoverNote(safeCover);
        if (stored != null) {
            app.setResumeOriginalName(stored.originalName());
            app.setResumeData(stored.data());
        }
        app.setStatus("RECEIVED");
        app.setCreatedAt(Instant.now());
        jobAppRepo.save(app);

        boolean mailQueued = sendJobApplicationMail && emailService.isConfigured();
        boolean sheetsQueued = sheetsSyncService.isConfigured();
        if (mailQueued || sheetsQueued) {
            asyncDispatcher.dispatchJobApplicationNotifications(app, stored, mailQueued, sheetsQueued);
        }
        String msg = mailQueued
                ? "Application submitted for " + app.getJobTitle() + " (Ref #" + appRef + ") and emailed to HR."
                : "Application submitted for " + app.getJobTitle() + " (Ref #" + appRef + ") and saved to database.";

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "applicationRef", appRef,
                "status", app.getStatus(),
                "emailSent", mailQueued,
                "emailStatus", !sendJobApplicationMail ? "DISABLED_BY_POLICY" : (mailQueued ? "QUEUED_ASYNC" : "NOT_CONFIGURED"),
                "sheetsSynced", sheetsQueued,
                "sheetsStatus", sheetsQueued ? "QUEUED_ASYNC" : "NOT_CONFIGURED",
                "message", msg
        ));
    }

    @PostMapping(value = "/refund-requests", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> submitRefundRequest(@Valid @RequestBody RefundPayload payload) {
        String safeClient = sanitizeUserText(payload.clientName(), "Client name");
        String safeEmail = sanitizeUserText(payload.email(), "Email");
        String safeInvoice = sanitizeUserText(payload.invoiceNumber(), "Invoice number");
        String rawEngagement = payload.engagementType() != null && !payload.engagementType().isBlank()
                ? payload.engagementType()
                : (payload.serviceCategory() != null && !payload.serviceCategory().isBlank()
                ? payload.serviceCategory()
                : "Software Product Engineering");
        String safeEngagement = sanitizeUserText(rawEngagement, "Engagement type");
        String safeReason = sanitizeUserText(payload.reason(), "Reason");

        String ticketId = "REF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        RefundRequest rr = new RefundRequest();
        rr.setTicketId(ticketId);
        rr.setClientName(safeClient);
        rr.setEmail(safeEmail);
        rr.setInvoiceNumber(safeInvoice);
        rr.setEngagementType(safeEngagement);
        rr.setReason(safeReason);
        rr.setStatus("PENDING_REVIEW");
        rr.setCreatedAt(Instant.now());
        rr.setUpdatedAt(Instant.now());
        refundRepo.save(rr);

        boolean mailQueued = sendRefundMail && emailService.isConfigured();
        if (mailQueued) {
            asyncDispatcher.dispatchRefundEmail(rr);
        }
        String msg = mailQueued
                ? "Refund request logged (Ticket #" + ticketId + ") and emailed to Finance & Accounts."
                : "Refund request logged (Ticket #" + ticketId + "). Our Finance & Account team responds within 3 business days.";

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "ticketId", ticketId,
                "status", rr.getStatus(),
                "emailSent", mailQueued,
                "emailStatus", !sendRefundMail ? "DISABLED_BY_POLICY" : (mailQueued ? "QUEUED_ASYNC" : "NOT_CONFIGURED"),
                "message", msg
        ));
    }

    @GetMapping("/refund-requests/{ticketId}")
    public Map<String, Object> lookupRefundTicket(@PathVariable String ticketId) {
        if (ticketId == null || !TICKET_ID_PATTERN.matcher(ticketId.trim()).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid refund ticket format.");
        }
        RefundRequest rr = refundRepo.findByTicketId(ticketId.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Refund ticket not found: " + ticketId));
        return Map.of(
                "ticketId", rr.getTicketId(),
                "engagementType", rr.getEngagementType(),
                "status", rr.getStatus(),
                "resolutionNotes", rr.getResolutionNotes() == null ? "" : rr.getResolutionNotes(),
                "updatedAt", rr.getUpdatedAt().toString()
        );
    }

    public record RefundPayload(
            @NotBlank String clientName,
            @NotBlank @Email String email,
            @NotBlank String invoiceNumber,
            String engagementType,
            String serviceCategory,
            @NotBlank @Size(min = 10, max = 3000) String reason
    ) {}

    private static String sanitizeOptionalText(String raw, int maxLen, String fieldLabel) {
        if (raw == null) return "";
        String cleaned = sanitizeUserText(raw, fieldLabel);
        return cleaned.length() > maxLen ? cleaned.substring(0, maxLen) : cleaned;
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleStatusException(ResponseStatusException ex) {
        String message = (ex.getReason() != null && !ex.getReason().isBlank())
                ? ex.getReason()
                : "Please check your submission fields and attached file.";
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", message));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadExceeded() {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", "Uploaded file exceeds the 5 MB limit."));
    }

    @ExceptionHandler({MissingServletRequestParameterException.class, MissingServletRequestPartException.class})
    public ResponseEntity<Map<String, Object>> handleMissingParam(Exception ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", ex.getMessage() != null ? ex.getMessage() : "Required form field is missing."));
    }

    private static String sanitizeUserText(String raw, String fieldLabel) {
        String stripped = raw.replaceAll("[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]", "").trim();
        String lower = stripped.toLowerCase(java.util.Locale.ENGLISH);
        if (lower.contains("<script")
                || lower.contains("</script")
                || lower.contains("<iframe")
                || lower.contains("srcdoc=")
                || lower.contains("javascript:")
                || lower.contains("vbscript:")
                || lower.contains("data:text/html")
                || lower.contains("<?php")
                || lower.contains("<%")
                || lower.contains("${jndi:")
                || lower.contains("${ldap:")
                || lower.contains("${rmi:")
                || DISALLOWED_EVENT_ATTR.matcher(stripped).find()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    fieldLabel + " contains disallowed script or injection payload."
            );
        }
        return stripped;
    }
}
