package com.senchola.inquiry.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.senchola.inquiry.entity.ConsultationRequest;
import com.senchola.inquiry.entity.GoogleSheetsConfig;
import com.senchola.inquiry.entity.JobApplication;
import com.senchola.inquiry.repository.GoogleSheetsConfigRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Syncs consultations and candidate job applications to configured Google Sheets URLs
 * or Google Apps Script webhooks (default candidate sheet name: {@code sechola_candidates}).
 */
@Service
public class GoogleSheetsSyncService {

    private static final Logger log = LoggerFactory.getLogger(GoogleSheetsSyncService.class);
    private static final DateTimeFormatter IST_FMT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss", Locale.ENGLISH).withZone(ZoneId.of("Asia/Kolkata"));

    private final ObjectMapper objectMapper;
    private final GoogleSheetsConfigRepository configRepo;
    private final HttpClient httpClient;
    private final String defaultWebhookUrl;
    private final String defaultConsultationsSheetUrl;
    private final String defaultCandidatesSheetUrl;
    private final String sheetName;
    private final String accountEmail;

    public GoogleSheetsSyncService(
            ObjectMapper objectMapper,
            GoogleSheetsConfigRepository configRepo,
            @Value("${app.google-sheets.webhook-url:}") String defaultWebhookUrl,
            @Value("${app.google-sheets.consultations-sheet-url:}") String defaultConsultationsSheetUrl,
            @Value("${app.google-sheets.candidates-sheet-url:}") String defaultCandidatesSheetUrl,
            @Value("${app.google-sheets.sheet-name:sechola_candidates}") String sheetName,
            @Value("${app.google-sheets.account-email:sencholatechnology@gmail.com}") String accountEmail
    ) {
        this.objectMapper = objectMapper;
        this.configRepo = configRepo;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(6))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
        this.defaultWebhookUrl = safeTrim(defaultWebhookUrl);
        this.defaultConsultationsSheetUrl = safeTrim(defaultConsultationsSheetUrl);
        this.defaultCandidatesSheetUrl = safeTrim(defaultCandidatesSheetUrl);
        this.sheetName = (sheetName == null || sheetName.isBlank()) ? "sechola_candidates" : sheetName.trim();
        this.accountEmail = safeTrim(accountEmail);
    }

    public boolean isConfigured() {
        return !resolveWebhookUrl().isEmpty()
                || !resolveConsultationsSheetUrl().isEmpty()
                || !resolveCandidatesSheetUrl().isEmpty();
    }

    public boolean isWebhookConfigured() {
        return !resolveWebhookUrl().isEmpty();
    }

    public String getSheetName() {
        return sheetName;
    }

    public String getAccountEmail() {
        return accountEmail;
    }

    public String resolveConsultationsSheetUrl() {
        String fromDb = configRepo.findById(1L).map(GoogleSheetsConfig::getConsultationsSheetUrl).orElse("");
        String chosen = !safeTrim(fromDb).isEmpty() ? safeTrim(fromDb) : defaultConsultationsSheetUrl;
        return isValidSpreadsheetUrl(chosen) ? chosen : "";
    }

    public String resolveCandidatesSheetUrl() {
        String fromDb = configRepo.findById(1L).map(GoogleSheetsConfig::getCandidatesSheetUrl).orElse("");
        String chosen = !safeTrim(fromDb).isEmpty() ? safeTrim(fromDb) : defaultCandidatesSheetUrl;
        return isValidSpreadsheetUrl(chosen) ? chosen : "";
    }

    public String resolveWebhookUrl() {
        String fromDb = configRepo.findById(1L).map(GoogleSheetsConfig::getWebhookUrl).orElse("");
        String chosen = !safeTrim(fromDb).isEmpty() ? safeTrim(fromDb) : defaultWebhookUrl;
        return isValidWebhookUrl(chosen) ? chosen : "";
    }

    public Map<String, Object> getStatusSummary() {
        Map<String, Object> map = new LinkedHashMap<>();
        String consultUrl = resolveConsultationsSheetUrl();
        String candUrl = resolveCandidatesSheetUrl();
        boolean webhookReady = isWebhookConfigured();
        map.put("configured", webhookReady || !consultUrl.isEmpty() || !candUrl.isEmpty());
        map.put("webhookConfigured", webhookReady);
        map.put("sheetName", sheetName);
        map.put("accountEmail", accountEmail);
        map.put("consultationsSheetUrl", consultUrl);
        map.put("candidatesSheetUrl", candUrl);
        return map;
    }

    public GoogleSheetsConfig saveConfig(String rawWebhookUrl, String rawConsultUrl, String rawCandUrl) {
        String cleanWebhook = validateOptionalWebhookUrl(rawWebhookUrl);
        String cleanConsult = validateOptionalSpreadsheetUrl(rawConsultUrl);
        String cleanCand = validateOptionalSpreadsheetUrl(rawCandUrl);

        GoogleSheetsConfig cfg = configRepo.findById(1L).orElseGet(GoogleSheetsConfig::new);
        cfg.setId(1L);
        if (rawWebhookUrl != null) cfg.setWebhookUrl(cleanWebhook);
        if (rawConsultUrl != null) cfg.setConsultationsSheetUrl(cleanConsult);
        if (rawCandUrl != null) cfg.setCandidatesSheetUrl(cleanCand);
        cfg.setUpdatedAt(Instant.now());
        return configRepo.save(cfg);
    }

    public SyncResult syncCandidate(JobApplication app) {
        String webhookUrl = resolveWebhookUrl();
        if (webhookUrl.isEmpty()) {
            return new SyncResult(false, "Google Sheets webhook pending configuration");
        }
        try {
            List<String> headers = List.of(
                    "Application Ref", "Position", "Full Name", "Email", "Mobile Number",
                    "Degree", "College Name", "Experience", "Resume File", "Status", "Submitted Date & Time"
            );
            List<String> rowValues = List.of(
                    safe(app.getApplicationRef()),
                    safe(app.getJobTitle()),
                    safe(app.getFullName()),
                    safe(app.getEmail()),
                    safe(app.getPhone()),
                    safe(app.getDegree()),
                    safe(app.getCollegeName()),
                    safe(app.getExperience()),
                    safe(app.getResumeOriginalName()),
                    safe(app.getStatus()),
                    IST_FMT.format(app.getCreatedAt()) + " IST"
            );

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("mode", "append");
            payload.put("sheetName", sheetName);
            payload.put("headers", headers);
            payload.put("rowValues", rowValues);
            payload.put("applicationRef", app.getApplicationRef());
            payload.put("submittedAt", IST_FMT.format(app.getCreatedAt()) + " IST");
            payload.put("fullName", safe(app.getFullName()));
            payload.put("email", safe(app.getEmail()));
            payload.put("phone", safe(app.getPhone()));
            payload.put("degree", safe(app.getDegree()));
            payload.put("collegeName", safe(app.getCollegeName()));
            payload.put("experience", safe(app.getExperience()));
            payload.put("jobTitle", safe(app.getJobTitle()));
            payload.put("coverNote", safe(app.getCoverNote()));
            payload.put("resumeOriginalName", safe(app.getResumeOriginalName()));
            payload.put("status", safe(app.getStatus()));

            HttpResponse<String> response = postJson(webhookUrl, payload);
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                captureReturnedSheetUrl(response.body(), false);
                log.info("Synced candidate {} to Google Sheet '{}'.", app.getApplicationRef(), sheetName);
                return new SyncResult(true, "Synced to Google Sheet '" + sheetName + "'");
            }
            return new SyncResult(false, "Saved in DB, Google Sheets HTTP " + response.statusCode());
        } catch (Exception ex) {
            log.warn("Failed syncing candidate {} to Google Sheets: {}", app.getApplicationRef(), ex.getMessage());
            return new SyncResult(false, "Saved in DB, Google Sheets sync skipped: " + ex.getMessage());
        }
    }

    public BatchSyncResult syncAllConsultations(List<ConsultationRequest> consultations) {
        String existingUrl = resolveConsultationsSheetUrl();
        String webhookUrl = resolveWebhookUrl();
        if (webhookUrl.isEmpty()) {
            return new BatchSyncResult(
                    !existingUrl.isEmpty(),
                    existingUrl,
                    consultations.size(),
                    existingUrl.isEmpty() ? "Webhook not configured." : "Using saved Google Sheet URL."
            );
        }

        List<List<String>> rows = new ArrayList<>();
        rows.add(List.of("Ref ID", "Client Name", "Email", "Phone", "Submitted Date & Time", "Project Brief", "Attachment", "Status"));
        for (ConsultationRequest req : consultations) {
            rows.add(List.of(
                    safe(req.getReferenceId()),
                    safe(req.getName()),
                    safe(req.getEmail()),
                    safe(req.getPhone()),
                    req.getCreatedAt() != null ? IST_FMT.format(req.getCreatedAt()) + " IST" : "",
                    safe(req.getProjectBrief()),
                    safe(req.getAttachmentOriginalName()),
                    safe(req.getStatus())
            ));
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("mode", "replace_all");
        payload.put("sheetName", "senchola_consultations");
        payload.put("rows", rows);

        try {
            HttpResponse<String> response = postJson(webhookUrl, payload);
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                String returnedUrl = captureReturnedSheetUrl(response.body(), true);
                String finalUrl = !returnedUrl.isEmpty() ? returnedUrl : existingUrl;
                return new BatchSyncResult(true, finalUrl, consultations.size(), "Synced " + consultations.size() + " consultation row(s) to Google Sheets.");
            }
            return new BatchSyncResult(false, existingUrl, consultations.size(), "Google Sheets webhook returned HTTP " + response.statusCode());
        } catch (Exception ex) {
            return new BatchSyncResult(false, existingUrl, consultations.size(), "Could not sync to Google Sheets: " + ex.getMessage());
        }
    }

    public BatchSyncResult syncAllCandidates(List<JobApplication> apps) {
        String existingUrl = resolveCandidatesSheetUrl();
        String webhookUrl = resolveWebhookUrl();
        if (webhookUrl.isEmpty()) {
            return new BatchSyncResult(
                    !existingUrl.isEmpty(),
                    existingUrl,
                    apps.size(),
                    existingUrl.isEmpty() ? "Webhook not configured." : "Using saved Google Sheet URL."
            );
        }

        List<List<String>> rows = new ArrayList<>();
        rows.add(List.of(
                "Application Ref", "Position", "Full Name", "Email", "Mobile Number",
                "Degree", "College Name", "Experience", "Resume File", "Status", "Submitted Date & Time"
        ));
        for (JobApplication app : apps) {
            rows.add(List.of(
                    safe(app.getApplicationRef()),
                    safe(app.getJobTitle()),
                    safe(app.getFullName()),
                    safe(app.getEmail()),
                    safe(app.getPhone()),
                    safe(app.getDegree()),
                    safe(app.getCollegeName()),
                    safe(app.getExperience()),
                    safe(app.getResumeOriginalName()),
                    safe(app.getStatus()),
                    app.getCreatedAt() != null ? IST_FMT.format(app.getCreatedAt()) + " IST" : ""
            ));
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("mode", "replace_all");
        payload.put("sheetName", sheetName);
        payload.put("rows", rows);

        try {
            HttpResponse<String> response = postJson(webhookUrl, payload);
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                String returnedUrl = captureReturnedSheetUrl(response.body(), false);
                String finalUrl = !returnedUrl.isEmpty() ? returnedUrl : existingUrl;
                return new BatchSyncResult(true, finalUrl, apps.size(), "Synced " + apps.size() + " candidate row(s) to Google Sheets.");
            }
            return new BatchSyncResult(false, existingUrl, apps.size(), "Google Sheets webhook returned HTTP " + response.statusCode());
        } catch (Exception ex) {
            return new BatchSyncResult(false, existingUrl, apps.size(), "Could not sync to Google Sheets: " + ex.getMessage());
        }
    }

    private HttpResponse<String> postJson(String webhookUrl, Map<String, Object> payload) throws Exception {
        String json = objectMapper.writeValueAsString(payload);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(webhookUrl))
                .timeout(Duration.ofSeconds(12))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();
        return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private String captureReturnedSheetUrl(String body, boolean consultationsTab) {
        if (body == null || body.isBlank()) return "";
        try {
            JsonNode root = objectMapper.readTree(body);
            String url = root.path("sheetUrl").asText("");
            if (isValidSpreadsheetUrl(url)) {
                GoogleSheetsConfig cfg = configRepo.findById(1L).orElseGet(GoogleSheetsConfig::new);
                cfg.setId(1L);
                if (consultationsTab) {
                    cfg.setConsultationsSheetUrl(url);
                } else {
                    cfg.setCandidatesSheetUrl(url);
                }
                cfg.setUpdatedAt(Instant.now());
                configRepo.save(cfg);
                return url;
            }
        } catch (Exception ignored) {
            // Webhook might return plain text instead of JSON
        }
        return "";
    }

    private static String validateOptionalWebhookUrl(String raw) {
        String clean = safeTrim(raw);
        if (clean.isEmpty()) return "";
        if (!isValidWebhookUrl(clean)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Webhook URL must use HTTPS on script.google.com or script.googleusercontent.com."
            );
        }
        return clean;
    }

    private static String validateOptionalSpreadsheetUrl(String raw) {
        String clean = safeTrim(raw);
        if (clean.isEmpty()) return "";
        if (!isValidSpreadsheetUrl(clean)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Spreadsheet URL must be a valid https://docs.google.com/spreadsheets/... link."
            );
        }
        return clean;
    }

    private static boolean isValidWebhookUrl(String url) {
        try {
            URI uri = URI.create(url);
            if (!"https".equalsIgnoreCase(uri.getScheme())) return false;
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ENGLISH);
            return "script.google.com".equals(host) || "script.googleusercontent.com".equals(host);
        } catch (Exception ex) {
            return false;
        }
    }

    private static boolean isValidSpreadsheetUrl(String url) {
        try {
            URI uri = URI.create(url);
            if (!"https".equalsIgnoreCase(uri.getScheme())) return false;
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ENGLISH);
            String path = uri.getPath() == null ? "" : uri.getPath();
            return "docs.google.com".equals(host) && path.startsWith("/spreadsheets/");
        } catch (Exception ex) {
            return false;
        }
    }

    private static String safe(String val) {
        return val == null ? "" : val;
    }

    private static String safeTrim(String val) {
        return val == null ? "" : val.trim();
    }

    public record SyncResult(boolean synced, String detail) {}

    public record BatchSyncResult(boolean synced, String sheetUrl, int rowCount, String detail) {}
}
