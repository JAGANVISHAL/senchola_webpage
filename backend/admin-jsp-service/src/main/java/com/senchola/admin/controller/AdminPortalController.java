package com.senchola.admin.controller;

import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Controller
@RequestMapping("/jsp")
public class AdminPortalController {

    private static final Logger log = LoggerFactory.getLogger(AdminPortalController.class);
    private static final DateTimeFormatter DISPLAY_TIME_FMT =
            DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm:ss a z", Locale.ENGLISH).withZone(ZoneId.of("Asia/Kolkata"));

    private final RestTemplate restTemplate;
    private final RestTemplate directRestTemplate = new RestTemplate();
    private final String contentBaseUrl;
    private final String contentDirectFallbackUrl;
    private final String inquiryBaseUrl;
    private final String inquiryDirectFallbackUrl;
    private final String internalAuthHeader;

    public AdminPortalController(
            RestTemplate restTemplate,
            @Value("${app.internal.content-base-url:http://content-service}") String contentBaseUrl,
            @Value("${app.internal.content-direct-url:http://127.0.0.1:8081}") String contentDirectFallbackUrl,
            @Value("${app.internal.inquiry-base-url:http://inquiry-service}") String inquiryBaseUrl,
            @Value("${app.internal.inquiry-direct-url:http://127.0.0.1:8082}") String inquiryDirectFallbackUrl,
            @Value("${app.internal.username}") String internalUser,
            @Value("${app.internal.password}") String internalPass
    ) {
        this.restTemplate = restTemplate;
        this.contentBaseUrl = contentBaseUrl.replaceAll("/+$", "");
        this.contentDirectFallbackUrl = contentDirectFallbackUrl.replaceAll("/+$", "");
        this.inquiryBaseUrl = inquiryBaseUrl.replaceAll("/+$", "");
        this.inquiryDirectFallbackUrl = inquiryDirectFallbackUrl.replaceAll("/+$", "");
        String creds = internalUser + ":" + internalPass;
        this.internalAuthHeader = "Basic " + Base64.getEncoder().encodeToString(creds.getBytes(StandardCharsets.UTF_8));
    }

    @GetMapping("/login")
    public String loginPage() {
        return "login";
    }

    @GetMapping("/admin/dashboard")
    public String dashboard(Model model, HttpServletResponse response) {
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store, no-cache, must-revalidate, max-age=0");
        response.setHeader(HttpHeaders.PRAGMA, "no-cache");
        response.setDateHeader(HttpHeaders.EXPIRES, 0);
        List<String> warnings = new ArrayList<>();

        Map<String, Object> contentStats = Map.of("pages", 0, "blogs", 0, "jobs", 0);
        List<Map<String, Object>> pages = Collections.emptyList();
        List<Map<String, Object>> jobs = Collections.emptyList();
        try {
            ResponseEntity<Map<String, Object>> statsResp = exchangeWithFallback(
                    contentBaseUrl, contentDirectFallbackUrl, "/api/content/stats",
                    HttpMethod.GET, null, new ParameterizedTypeReference<>() {}
            );
            if (statsResp.getBody() != null) contentStats = statsResp.getBody();

            ResponseEntity<List<Map<String, Object>>> pagesResp = exchangeWithFallback(
                    contentBaseUrl, contentDirectFallbackUrl, "/api/content/pages",
                    HttpMethod.GET, null, new ParameterizedTypeReference<>() {}
            );
            if (pagesResp.getBody() != null) pages = pagesResp.getBody();

            ResponseEntity<List<Map<String, Object>>> jobsResp = exchangeWithFallback(
                    contentBaseUrl, contentDirectFallbackUrl, "/api/content/admin/jobs",
                    HttpMethod.GET, new HttpEntity<>(buildInternalHeaders(false)), new ParameterizedTypeReference<>() {}
            );
            if (jobsResp.getBody() != null) jobs = jobsResp.getBody();
        } catch (Exception ex) {
            warnings.add("content-service is currently unreachable via load balancer (" + ex.getClass().getSimpleName() + ").");
        }

        Map<String, Object> inquirySummary = new LinkedHashMap<>();
        inquirySummary.put("consultations", Collections.emptyList());
        inquirySummary.put("jobApplications", Collections.emptyList());
        inquirySummary.put("refundRequests", Collections.emptyList());
        inquirySummary.put("cookieConsents", Collections.emptyList());
        inquirySummary.put("counts", Map.of("consultations", 0, "jobApplications", 0, "refundRequests", 0, "cookieConsents", 0));

        try {
            ResponseEntity<Map<String, Object>> summaryResp = fetchInquirySummaryWithFallback();
            if (summaryResp != null && summaryResp.getBody() != null) {
                inquirySummary = summaryResp.getBody();
                enrichFormattedTimestamps(inquirySummary.get("consultations"), "createdAt", "createdAtFormatted", "createdDateIso");
                enrichFormattedTimestamps(inquirySummary.get("jobApplications"), "createdAt", "createdAtFormatted", "createdDateIso");
                enrichFormattedTimestamps(inquirySummary.get("refundRequests"), "createdAt", "createdAtFormatted", "createdDateIso");
                enrichFormattedTimestamps(inquirySummary.get("cookieConsents"), "consentedAt", "consentedAtFormatted", "consentedDateIso");
            }
        } catch (Exception ex) {
            warnings.add("inquiry-service is currently unreachable via load balancer (" + ex.getClass().getSimpleName() + ").");
        }

        model.addAttribute("contentStats", contentStats);
        model.addAttribute("pages", pages);
        model.addAttribute("totalPagesCount", pages.size());
        model.addAttribute("jobs", jobs);
        model.addAttribute("inquirySummary", inquirySummary);
        model.addAttribute("warnings", warnings);
        return "dashboard";
    }

    /** Opens an interactive fullscreen Google-Sheets-style spreadsheet pre-populated with Consultations. */
    @GetMapping("/admin/consultations/sheet-view")
    public String consultationsSheetView(Model model) {
        return renderSheetView("consultations", model);
    }

    /** Opens an interactive fullscreen Google-Sheets-style spreadsheet pre-populated with Candidate Job Applications. */
    @GetMapping("/admin/job-applications/sheet-view")
    public String jobApplicationsSheetView(Model model) {
        return renderSheetView("job-applications", model);
    }

    private String renderSheetView(String target, Model model) {
        Map<String, Object> summary = Collections.emptyMap();
        String sheetWarning = "";
        try {
            ResponseEntity<Map<String, Object>> summaryResp = fetchInquirySummaryWithFallback();
            if (summaryResp != null && summaryResp.getBody() != null) {
                summary = summaryResp.getBody();
            }
        } catch (Exception ex) {
            sheetWarning = "Could not load records from inquiry-service (" + ex.getClass().getSimpleName() + ").";
        }

        boolean isConsult = "consultations".equalsIgnoreCase(target);
        Object rawList = summary.get(isConsult ? "consultations" : "jobApplications");
        enrichFormattedTimestamps(rawList, "createdAt", "createdAtFormatted", "createdDateIso");
        List<?> rowList = rawList instanceof List<?> list ? list : Collections.emptyList();

        model.addAttribute("sheetTarget", isConsult ? "consultations" : "job-applications");
        model.addAttribute("sheetTitle", isConsult ? "Senchola Consultations — Google Sheet View" : "sechola_candidates — Google Sheet View");
        model.addAttribute("exportPath", isConsult ? "/jsp/admin/consultations/export" : "/jsp/admin/job-applications/export");
        model.addAttribute("rows", rowList);
        model.addAttribute("rowCount", rowList.size());
        model.addAttribute("sheetWarning", sheetWarning);
        model.addAttribute("sheetsStatus", summary.get("sheetsStatus") instanceof Map<?, ?> m ? m : Collections.emptyMap());
        return "sheet-view";
    }

    private ResponseEntity<Map<String, Object>> fetchInquirySummaryWithFallback() {
        return exchangeWithFallback(
                inquiryBaseUrl,
                inquiryDirectFallbackUrl,
                "/api/inquiries/admin/summary",
                HttpMethod.GET,
                new HttpEntity<>(buildInternalHeaders(false)),
                new ParameterizedTypeReference<>() {}
        );
    }

    private <T> ResponseEntity<T> exchangeWithFallback(
            String primaryBase,
            String fallbackBase,
            String path,
            HttpMethod method,
            HttpEntity<?> entity,
            ParameterizedTypeReference<T> typeRef
    ) {
        try {
            return restTemplate.exchange(primaryBase + path, method, entity, typeRef);
        } catch (HttpClientErrorException clientEx) {
            throw clientEx;
        } catch (Exception primaryEx) {
            if (fallbackBase != null && !fallbackBase.isEmpty() && !fallbackBase.equalsIgnoreCase(primaryBase)) {
                return directRestTemplate.exchange(fallbackBase + path, method, entity, typeRef);
            }
            throw primaryEx;
        }
    }

    /** Saves Google Sheets webhook & direct sheet URLs in inquiry-service database. */
    @PostMapping("/admin/google-sheets/config")
    public String saveGoogleSheetsConfig(
            @RequestParam(required = false, defaultValue = "") String webhookUrl,
            @RequestParam(required = false, defaultValue = "") String consultationsSheetUrl,
            @RequestParam(required = false, defaultValue = "") String candidatesSheetUrl,
            RedirectAttributes redirectAttributes
    ) {
        try {
            Map<String, String> payload = new LinkedHashMap<>();
            if (!webhookUrl.isBlank()) payload.put("webhookUrl", webhookUrl.trim());
            if (!consultationsSheetUrl.isBlank()) payload.put("consultationsSheetUrl", consultationsSheetUrl.trim());
            if (!candidatesSheetUrl.isBlank()) payload.put("candidatesSheetUrl", candidatesSheetUrl.trim());
            if (payload.isEmpty()) {
                payload.put("webhookUrl", "");
                payload.put("consultationsSheetUrl", "");
                payload.put("candidatesSheetUrl", "");
            }
            exchangeWithFallback(
                    inquiryBaseUrl,
                    inquiryDirectFallbackUrl,
                    "/api/inquiries/admin/google-sheets/config",
                    HttpMethod.POST,
                    new HttpEntity<>(payload, buildInternalHeaders(true)),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            redirectAttributes.addFlashAttribute("flashMessage", "Saved Google Sheets connection settings.");
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashError", "Could not save Google Sheets settings: " + safeErrorMessage(ex));
        }
        return "redirect:/jsp/admin/dashboard";
    }

    /** Syncs current rows to connected Google Sheet and returns live sheet URL if configured. */
    @PostMapping("/admin/google-sheets/sync")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> syncGoogleSheetsAjax(
            @RequestParam(defaultValue = "job-applications") String target
    ) {
        String safeTarget = "consultations".equalsIgnoreCase(target) ? "consultations" : "job-applications";
        try {
            ResponseEntity<Map<String, Object>> resp = exchangeWithFallback(
                    inquiryBaseUrl,
                    inquiryDirectFallbackUrl,
                    "/api/inquiries/admin/google-sheets/sync?target=" + safeTarget,
                    HttpMethod.POST,
                    new HttpEntity<>(buildInternalHeaders(false)),
                    new ParameterizedTypeReference<>() {}
            );
            return ResponseEntity.ok(resp.getBody() != null ? resp.getBody() : Map.of("synced", false));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
                    "synced", false,
                    "detail", safeErrorMessage(ex)
            ));
        }
    }

    /** Downloads all consultation requests as Excel (.xlsx) or CSV (.csv). */
    @GetMapping("/admin/consultations/export")
    public ResponseEntity<byte[]> exportConsultations(@RequestParam(defaultValue = "xlsx") String format) {
        String safeFormat = "csv".equalsIgnoreCase(format) ? "csv" : "xlsx";
        return proxyInquiryResource("/api/inquiries/admin/consultations/export?format=" + safeFormat);
    }

    /** Downloads all candidate job applications as Excel (.xlsx) or CSV (.csv). */
    @GetMapping("/admin/job-applications/export")
    public ResponseEntity<byte[]> exportJobApplications(@RequestParam(defaultValue = "xlsx") String format) {
        String safeFormat = "csv".equalsIgnoreCase(format) ? "csv" : "xlsx";
        return proxyInquiryResource("/api/inquiries/admin/job-applications/export?format=" + safeFormat);
    }

    /** Proxies consultation PDF/file attachments from inquiry-service using authenticated admin session. */
    @GetMapping("/admin/consultations/{id}/attachment")
    public ResponseEntity<byte[]> viewConsultationAttachment(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean download
    ) {
        return proxyInquiryResource("/api/inquiries/admin/consultations/" + id + "/attachment" + (download ? "?download=true" : ""));
    }

    /** Proxies applicant resume PDF/DOC files from inquiry-service using authenticated admin session. */
    @GetMapping("/admin/job-applications/{id}/resume")
    public ResponseEntity<byte[]> viewJobApplicationResume(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean download
    ) {
        return proxyInquiryResource("/api/inquiries/admin/job-applications/" + id + "/resume" + (download ? "?download=true" : ""));
    }

    private ResponseEntity<byte[]> proxyInquiryResource(String upstreamPath) {
        try {
            ResponseEntity<byte[]> upstream = exchangeWithFallback(
                    inquiryBaseUrl,
                    inquiryDirectFallbackUrl,
                    upstreamPath,
                    HttpMethod.GET,
                    new HttpEntity<>(buildInternalHeaders(false)),
                    new ParameterizedTypeReference<>() {}
            );
            HttpHeaders out = new HttpHeaders();
            if (upstream.getHeaders().getContentType() != null) {
                out.setContentType(upstream.getHeaders().getContentType());
            }
            String disposition = upstream.getHeaders().getFirst(HttpHeaders.CONTENT_DISPOSITION);
            if (disposition != null) {
                out.set(HttpHeaders.CONTENT_DISPOSITION, disposition);
            }
            out.set(HttpHeaders.CACHE_CONTROL, "no-store");
            return new ResponseEntity<>(upstream.getBody(), out, upstream.getStatusCode());
        } catch (HttpStatusCodeException ex) {
            if (ex.getStatusCode() == HttpStatus.NOT_FOUND) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.status(ex.getStatusCode()).build();
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).build();
        }
    }

    @SuppressWarnings("unchecked")
    private static void enrichFormattedTimestamps(Object listObj, String sourceKey, String formattedKey, String dateIsoKey) {
        if (!(listObj instanceof List<?> items)) return;
        DateTimeFormatter isoDateFmt = DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.ENGLISH).withZone(ZoneId.of("Asia/Kolkata"));
        for (Object item : items) {
            if (!(item instanceof Map<?, ?> rawMap)) continue;
            Map<String, Object> row = (Map<String, Object>) rawMap;
            Object rawTs = row.get(sourceKey);
            String formatted = "";
            String dateIso = "";
            if (rawTs != null) {
                try {
                    Instant inst = Instant.parse(rawTs.toString());
                    formatted = DISPLAY_TIME_FMT.format(inst);
                    dateIso = isoDateFmt.format(inst);
                } catch (Exception ignored) {
                    formatted = rawTs.toString();
                }
            }
            row.put(formattedKey, formatted);
            row.put(dateIsoKey, dateIso);
        }
    }

    @PostMapping("/admin/refunds/status")
    public String updateRefundStatus(
            @RequestParam String ticketId,
            @RequestParam String status,
            @RequestParam(required = false, defaultValue = "") String resolutionNotes,
            RedirectAttributes redirectAttributes
    ) {
        try {
            Map<String, String> payload = Map.of("status", status, "resolutionNotes", resolutionNotes);
            exchangeWithFallback(
                    inquiryBaseUrl,
                    inquiryDirectFallbackUrl,
                    "/api/inquiries/admin/refund-requests/" + ticketId + "/status",
                    HttpMethod.POST,
                    new HttpEntity<>(payload, buildInternalHeaders(true)),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            redirectAttributes.addFlashAttribute("flashMessage", "Updated refund ticket " + ticketId + " to " + status + ".");
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashError", "Could not update refund ticket: " + safeErrorMessage(ex));
        }
        return "redirect:/jsp/admin/dashboard";
    }

    @PostMapping("/admin/consultations/status")
    public String updateConsultationStatus(
            @RequestParam Long id,
            @RequestParam String status,
            RedirectAttributes redirectAttributes
    ) {
        try {
            exchangeWithFallback(
                    inquiryBaseUrl,
                    inquiryDirectFallbackUrl,
                    "/api/inquiries/admin/consultations/" + id + "/status",
                    HttpMethod.POST,
                    new HttpEntity<>(Map.of("status", status), buildInternalHeaders(true)),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            redirectAttributes.addFlashAttribute("flashMessage", "Updated consultation #" + id + " to " + status + ".");
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashError", "Could not update consultation: " + safeErrorMessage(ex));
        }
        return "redirect:/jsp/admin/dashboard";
    }

    @PostMapping("/admin/consultations/delete-selected")
    public Object deleteSelectedConsultations(
            @RequestParam(name = "ids", required = false) List<Long> ids,
            @RequestHeader(value = "X-Requested-With", required = false) String requestedWith,
            RedirectAttributes redirectAttributes
    ) {
        return batchDeleteInquiries(
                "/api/inquiries/admin/consultations/batch-delete",
                ids,
                "consultation request",
                requestedWith,
                redirectAttributes
        );
    }

    @PostMapping("/admin/job-applications/delete-selected")
    public Object deleteSelectedJobApplications(
            @RequestParam(name = "ids", required = false) List<Long> ids,
            @RequestHeader(value = "X-Requested-With", required = false) String requestedWith,
            RedirectAttributes redirectAttributes
    ) {
        return batchDeleteInquiries(
                "/api/inquiries/admin/job-applications/batch-delete",
                ids,
                "job application",
                requestedWith,
                redirectAttributes
        );
    }

    @PostMapping("/admin/job-applications/status")
    public String updateJobApplicationStatus(
            @RequestParam Long id,
            @RequestParam String status,
            RedirectAttributes redirectAttributes
    ) {
        try {
            exchangeWithFallback(
                    inquiryBaseUrl,
                    inquiryDirectFallbackUrl,
                    "/api/inquiries/admin/job-applications/" + id + "/status",
                    HttpMethod.POST,
                    new HttpEntity<>(Map.of("status", status), buildInternalHeaders(true)),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            redirectAttributes.addFlashAttribute("flashMessage", "Updated job application #" + id + " to " + status + ".");
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashError", "Could not update job application: " + safeErrorMessage(ex));
        }
        return "redirect:/jsp/admin/dashboard";
    }

    @PostMapping("/admin/jobs")
    public String createJob(
            @RequestParam String title,
            @RequestParam String department,
            @RequestParam String location,
            @RequestParam String employmentType,
            @RequestParam(required = false, defaultValue = "") String description,
            @RequestParam(defaultValue = "false") boolean active,
            RedirectAttributes redirectAttributes
    ) {
        try {
            Map<String, Object> body = buildJobPayload(title, department, location, employmentType, description, active);
            exchangeWithFallback(
                    contentBaseUrl,
                    contentDirectFallbackUrl,
                    "/api/content/jobs",
                    HttpMethod.POST,
                    new HttpEntity<>(body, buildInternalHeaders(true)),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            redirectAttributes.addFlashAttribute("flashMessage", "Added job opening '" + title.trim() + "'. Public webpage synced.");
            redirectAttributes.addFlashAttribute("jobsUpdated", true);
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashError", "Could not add job opening: " + safeErrorMessage(ex));
        }
        return "redirect:/jsp/admin/dashboard#sec-job-openings";
    }

    @PostMapping("/admin/jobs/update")
    public Object updateJob(
            @RequestParam Long id,
            @RequestParam String title,
            @RequestParam String department,
            @RequestParam String location,
            @RequestParam String employmentType,
            @RequestParam(required = false, defaultValue = "") String description,
            @RequestParam(defaultValue = "false") boolean active,
            @RequestHeader(value = "X-Requested-With", required = false) String requestedWith,
            RedirectAttributes redirectAttributes
    ) {
        try {
            sendJobUpdate(id, title, department, location, employmentType, description, active);
            String msg = "Saved job opening '" + title.trim() + "'. Public webpage synced.";
            if (isAjaxRequest(requestedWith)) {
                Map<String, Object> extra = new LinkedHashMap<>();
                extra.put("id", id);
                extra.put("title", title.trim());
                extra.put("department", department.trim());
                extra.put("location", location.trim());
                extra.put("employmentType", employmentType.trim());
                extra.put("active", active);
                extra.put("jobsUpdated", true);
                return ajaxResult(HttpStatus.OK, true, msg, extra);
            }
            redirectAttributes.addFlashAttribute("flashMessage", msg);
            redirectAttributes.addFlashAttribute("jobsUpdated", true);
        } catch (Exception ex) {
            String errMsg = "Could not update job opening: " + safeErrorMessage(ex);
            if (isAjaxRequest(requestedWith)) {
                return ajaxResult(HttpStatus.BAD_GATEWAY, false, errMsg, Map.of("id", id));
            }
            redirectAttributes.addFlashAttribute("flashError", errMsg);
        }
        return "redirect:/jsp/admin/dashboard#sec-job-openings";
    }

    @PostMapping("/admin/jobs/save-all")
    public Object saveAllJobs(
            @ModelAttribute JobBatchForm batchForm,
            @RequestHeader(value = "X-Requested-With", required = false) String requestedWith,
            RedirectAttributes redirectAttributes
    ) {
        List<JobRowForm> rows = batchForm != null && batchForm.getRows() != null
                ? batchForm.getRows()
                : Collections.emptyList();
        int savedCount = 0;
        try {
            for (JobRowForm row : rows) {
                if (row == null || row.getId() == null) {
                    continue;
                }
                if (isBlank(row.getTitle()) || isBlank(row.getDepartment())
                        || isBlank(row.getLocation()) || isBlank(row.getEmploymentType())) {
                    throw new IllegalArgumentException("All job rows must include Title, Department, Location, and Type.");
                }
                sendJobUpdate(
                        row.getId(),
                        row.getTitle(),
                        row.getDepartment(),
                        row.getLocation(),
                        row.getEmploymentType(),
                        row.getDescription() != null ? row.getDescription() : "",
                        row.isActive()
                );
                savedCount++;
            }
            if (savedCount == 0) {
                String emptyMsg = "No job opening rows were submitted to save.";
                if (isAjaxRequest(requestedWith)) {
                    return ajaxResult(HttpStatus.BAD_REQUEST, false, emptyMsg, Map.of("savedCount", 0));
                }
                redirectAttributes.addFlashAttribute("flashError", emptyMsg);
            } else {
                String okMsg = "Saved all " + savedCount + " job opening(s). Public webpage synced.";
                if (isAjaxRequest(requestedWith)) {
                    return ajaxResult(HttpStatus.OK, true, okMsg, Map.of("savedCount", savedCount, "jobsUpdated", true));
                }
                redirectAttributes.addFlashAttribute("flashMessage", okMsg);
                redirectAttributes.addFlashAttribute("jobsUpdated", true);
            }
        } catch (Exception ex) {
            String errMsg = "Saved " + savedCount + " opening(s), then stopped: " + safeErrorMessage(ex);
            if (isAjaxRequest(requestedWith)) {
                HttpStatus status = ex instanceof IllegalArgumentException ? HttpStatus.BAD_REQUEST : HttpStatus.BAD_GATEWAY;
                return ajaxResult(status, false, errMsg, Map.of("savedCount", savedCount));
            }
            redirectAttributes.addFlashAttribute("flashError", errMsg);
        }
        return "redirect:/jsp/admin/dashboard#sec-job-openings";
    }

    @PostMapping("/admin/jobs/delete")
    public Object deleteJob(
            @RequestParam Long id,
            @RequestParam(required = false, defaultValue = "") String title,
            @RequestHeader(value = "X-Requested-With", required = false) String requestedWith,
            RedirectAttributes redirectAttributes
    ) {
        try {
            exchangeWithFallback(
                    contentBaseUrl,
                    contentDirectFallbackUrl,
                    "/api/content/jobs/" + id,
                    HttpMethod.DELETE,
                    new HttpEntity<>(buildInternalHeaders(false)),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            String label = !title.isBlank() ? "'" + title.trim() + "'" : "#" + id;
            String msg = "Deleted job opening " + label + ". Public webpage synced.";
            if (isAjaxRequest(requestedWith)) {
                return ajaxResult(HttpStatus.OK, true, msg, Map.of("deletedId", id, "jobsUpdated", true));
            }
            redirectAttributes.addFlashAttribute("flashMessage", msg);
            redirectAttributes.addFlashAttribute("jobsUpdated", true);
        } catch (Exception ex) {
            String errMsg = "Could not delete job opening: " + safeErrorMessage(ex);
            if (isAjaxRequest(requestedWith)) {
                return ajaxResult(HttpStatus.BAD_GATEWAY, false, errMsg, Map.of("deletedId", id));
            }
            redirectAttributes.addFlashAttribute("flashError", errMsg);
        }
        return "redirect:/jsp/admin/dashboard#sec-job-openings";
    }

    @PostMapping("/admin/pages")
    public String createPage(
            @RequestParam String title,
            @RequestParam String slug,
            @RequestParam(defaultValue = "services") String category,
            @RequestParam(required = false, defaultValue = "") String seoDescription,
            @RequestParam(required = false, defaultValue = "") String bodyText,
            RedirectAttributes redirectAttributes
    ) {
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("title", title);
            body.put("slug", slug);
            body.put("category", category);
            body.put("seoDescription", seoDescription);
            body.put("bodyText", bodyText);
            exchangeWithFallback(
                    contentBaseUrl,
                    contentDirectFallbackUrl,
                    "/api/content/pages",
                    HttpMethod.POST,
                    new HttpEntity<>(body, buildInternalHeaders(true)),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            redirectAttributes.addFlashAttribute("flashMessage", "Saved CMS page '" + title + "' (/page/" + slug + ").");
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashError", "Could not save CMS page: " + safeErrorMessage(ex));
        }
        return "redirect:/jsp/admin/dashboard";
    }

    private HttpHeaders buildInternalHeaders(boolean json) {
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.AUTHORIZATION, internalAuthHeader);
        if (json) {
            headers.setContentType(MediaType.APPLICATION_JSON);
        }
        return headers;
    }

    private boolean isAjaxRequest(String requestedWith) {
        return "XMLHttpRequest".equalsIgnoreCase(requestedWith);
    }

    private ResponseEntity<Map<String, Object>> ajaxResult(
            HttpStatus status,
            boolean ok,
            String message,
            Map<String, Object> extra
    ) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", ok);
        body.put("message", message);
        if (extra != null) {
            body.putAll(extra);
        }
        return ResponseEntity.status(status).body(body);
    }

    private Object batchDeleteInquiries(
            String upstreamPath,
            List<Long> ids,
            String itemLabel,
            String requestedWith,
            RedirectAttributes redirectAttributes
    ) {
        if (ids == null || ids.isEmpty()) {
            String emptyMsg = "Please select at least one " + itemLabel + " to delete.";
            if (isAjaxRequest(requestedWith)) {
                return ajaxResult(HttpStatus.BAD_REQUEST, false, emptyMsg, Map.of("deleted", 0, "deletedIds", Collections.emptyList()));
            }
            redirectAttributes.addFlashAttribute("flashError", emptyMsg);
            return "redirect:/jsp/admin/dashboard";
        }
        try {
            ResponseEntity<Map<String, Object>> response = exchangeWithFallback(
                    inquiryBaseUrl,
                    inquiryDirectFallbackUrl,
                    upstreamPath,
                    HttpMethod.POST,
                    new HttpEntity<>(Map.of("ids", ids), buildInternalHeaders(true)),
                    new ParameterizedTypeReference<>() {}
            );
            Object deletedObj = response.getBody() != null && response.getBody().get("deleted") != null
                    ? response.getBody().get("deleted")
                    : ids.size();
            String okMsg = "Deleted " + deletedObj + " selected " + itemLabel + "(s).";
            if (isAjaxRequest(requestedWith)) {
                return ajaxResult(HttpStatus.OK, true, okMsg, Map.of("deleted", deletedObj, "deletedIds", ids));
            }
            redirectAttributes.addFlashAttribute("flashMessage", okMsg);
        } catch (Exception ex) {
            String errMsg = "Could not delete selected " + itemLabel + "(s): " + safeErrorMessage(ex);
            if (isAjaxRequest(requestedWith)) {
                return ajaxResult(HttpStatus.BAD_GATEWAY, false, errMsg, Map.of("deleted", 0));
            }
            redirectAttributes.addFlashAttribute("flashError", errMsg);
        }
        return "redirect:/jsp/admin/dashboard";
    }

    private void sendJobUpdate(
            Long id,
            String title,
            String department,
            String location,
            String employmentType,
            String description,
            boolean active
    ) {
        Map<String, Object> body = buildJobPayload(title, department, location, employmentType, description, active);
        exchangeWithFallback(
                contentBaseUrl,
                contentDirectFallbackUrl,
                "/api/content/jobs/" + id,
                HttpMethod.PUT,
                new HttpEntity<>(body, buildInternalHeaders(true)),
                new ParameterizedTypeReference<Map<String, Object>>() {}
        );
    }

    private boolean isBlank(String val) {
        return val == null || val.isBlank();
    }

    private Map<String, Object> buildJobPayload(
            String title,
            String department,
            String location,
            String employmentType,
            String description,
            boolean active
    ) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("title", title);
        body.put("department", department);
        body.put("location", location);
        body.put("employmentType", employmentType);
        body.put("description", description);
        body.put("active", active);
        return body;
    }

    public static class JobBatchForm {
        private List<JobRowForm> rows = new ArrayList<>();

        public List<JobRowForm> getRows() { return rows; }
        public void setRows(List<JobRowForm> rows) { this.rows = rows; }
    }

    public static class JobRowForm {
        private Long id;
        private String title;
        private String department;
        private String location;
        private String employmentType;
        private String description;
        private boolean active;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }

        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }

        public String getEmploymentType() { return employmentType; }
        public void setEmploymentType(String employmentType) { this.employmentType = employmentType; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    private static String safeErrorMessage(Exception ex) {
        log.warn("Admin operation failed: {}", ex.getMessage());
        if (ex instanceof IllegalArgumentException && ex.getMessage() != null && !ex.getMessage().isBlank()) {
            return ex.getMessage();
        }
        if (ex instanceof HttpClientErrorException httpEx && httpEx.getStatusCode().is4xxClientError()) {
            return "Request rejected (" + httpEx.getStatusCode().value() + "). Check your input and try again.";
        }
        return "Service temporarily unavailable or request rejected.";
    }
}
