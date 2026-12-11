package com.senchola.admin;

import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "eureka.client.enabled=false",
        "app.mail.enabled=true",
        "app.internal.content-direct-url=",
        "app.internal.inquiry-direct-url=",
        "app.admin.recovery-email=owner@senchola.test",
        "spring.mail.username=owner@senchola.test",
        "spring.mail.password=test-app-pass",
        "app.admin.credentials-file=./target/test-admin-credentials.properties"
})
class AdminJspServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private InMemoryUserDetailsManager userDetailsManager;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockBean
    private JavaMailSender javaMailSender;

    @BeforeEach
    void resetTestAdminPassword() {
        var user = userDetailsManager.loadUserByUsername("admin");
        userDetailsManager.updatePassword(user, passwordEncoder.encode("Senchola@2026"));
    }

    @AfterEach
    void cleanupCredsFile() throws Exception {
        Files.deleteIfExists(Paths.get("./target/test-admin-credentials.properties"));
    }

    @Test
    void compilesAndRendersLoginJspOverTomcat() {
        ResponseEntity<String> resp = restTemplate.getForEntity("/jsp/login", String.class);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(resp.getBody()).contains("Senchola JSP Admin Portal");
        assertThat(resp.getBody()).contains("_csrf");
        assertThat(resp.getBody()).contains("/jsp/forgot-password");
        assertThat(resp.getBody()).doesNotContain("Back to Public React Site");
    }

    @Test
    void enforcesDoubleVerificationGmailOtpForAdminPasswordReset() throws Exception {
        List<MimeMessage> sentMessages = new ArrayList<>();
        when(javaMailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage(Session.getInstance(new Properties())));
        doAnswer(inv -> {
            sentMessages.add(inv.getArgument(0));
            return null;
        }).when(javaMailSender).send(any(MimeMessage.class));

        MockHttpSession session = new MockHttpSession();

        mockMvc.perform(get("/jsp/forgot-password").session(session))
                .andExpect(status().isOk())
                .andExpect(view().name("forgot-password"))
                .andExpect(forwardedUrl("/WEB-INF/jsp/forgot-password.jsp"));

        // Reject unauthorized email even with valid username
        mockMvc.perform(post("/jsp/forgot-password/send-otp")
                        .session(session)
                        .with(csrf())
                        .param("username", "admin")
                        .param("recoveryEmail", "attacker@evil.test"))
                .andExpect(status().is3xxRedirection())
                .andExpect(flash().attributeExists("flashErr"));
        assertThat(sentMessages).isEmpty();

        // Authorized username + authorized Gmail sends 6-digit OTP
        mockMvc.perform(post("/jsp/forgot-password/send-otp")
                        .session(session)
                        .with(csrf())
                        .param("username", "admin")
                        .param("recoveryEmail", "owner@senchola.test"))
                .andExpect(status().is3xxRedirection())
                .andExpect(flash().attributeExists("flashOk"));
        assertThat(sentMessages).hasSize(1);

        String otpBody = String.valueOf(sentMessages.get(0).getContent());
        Matcher m = Pattern.compile("\\b(\\d{6})\\b").matcher(otpBody);
        assertThat(m.find()).isTrue();
        String otp = m.group(1);

        // Wrong OTP rejected
        mockMvc.perform(post("/jsp/forgot-password/verify-otp")
                        .session(session)
                        .with(csrf())
                        .param("otp", "000000"))
                .andExpect(status().is3xxRedirection())
                .andExpect(flash().attributeExists("flashErr"));

        // Valid OTP unlocks password reset
        mockMvc.perform(post("/jsp/forgot-password/verify-otp")
                        .session(session)
                        .with(csrf())
                        .param("otp", otp))
                .andExpect(status().is3xxRedirection())
                .andExpect(flash().attributeExists("flashOk"));

        // Complete password reset and log in using the new password
        mockMvc.perform(post("/jsp/forgot-password/reset")
                        .session(session)
                        .with(csrf())
                        .param("newPassword", "SencholaNewPass2026")
                        .param("confirmPassword", "SencholaNewPass2026"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/jsp/login?reset=true"));

        mockMvc.perform(post("/jsp/login")
                        .with(csrf())
                        .param("username", "admin")
                        .param("password", "SencholaNewPass2026"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/jsp/admin/dashboard"));

        assertThat(sentMessages).hasSize(2);
        assertThat(Files.exists(Paths.get("./target/test-admin-credentials.properties"))).isTrue();
    }

    @Test
    void redirectsUnauthenticatedDashboardAndAttachmentToLogin() throws Exception {
        mockMvc.perform(get("/jsp/admin/dashboard"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrlPattern("**/jsp/login"));

        mockMvc.perform(get("/jsp/admin/consultations/1/attachment"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrlPattern("**/jsp/login"));

        mockMvc.perform(get("/jsp/admin/consultations/export"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrlPattern("**/jsp/login"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void rendersDashboardModelGracefullyEvenWhenMicroservicesAreOffline() throws Exception {
        mockMvc.perform(get("/jsp/admin/dashboard"))
                .andExpect(status().isOk())
                .andExpect(view().name("dashboard"))
                .andExpect(model().attributeExists("contentStats", "jobs", "inquirySummary", "warnings"))
                .andExpect(forwardedUrl("/WEB-INF/jsp/dashboard.jsp"));
    }

    @Test
    void rendersDashboardJspWithoutPublicSiteOrSeoHeaderLinks() throws Exception {
        String jsp = java.nio.file.Files.readString(
                java.nio.file.Paths.get("src/main/webapp/WEB-INF/jsp/dashboard.jsp")
        );
        assertThat(jsp).doesNotContain("Public React Site");
        assertThat(jsp).doesNotContain("SEO Sitemap");
        assertThat(jsp).contains("Submitted Date &amp; Time");
        assertThat(jsp).contains("Consultation Sheet (Excel Format Preview)");
        assertThat(jsp).contains("sechola_candidates");
        assertThat(jsp).contains("Current Job Openings (Add / Edit / Delete)");
        assertThat(jsp).contains("/jsp/admin/jobs/save-all");
        assertThat(jsp).contains("Save All Changes");
        assertThat(jsp).contains("/jsp/admin/consultations/delete-selected");
        assertThat(jsp).contains("/jsp/admin/job-applications/delete-selected");
        assertThat(jsp).contains("selectAllConsultations");
        assertThat(jsp).contains("selectAllJobApplications");
        assertThat(jsp).contains("section-banner");
        assertThat(jsp).contains("filter-bar");
        assertThat(jsp).contains("Google Sheet View");
        assertThat(jsp).contains("ajaxStatusAlert");
        assertThat(jsp).contains("ajaxFloatingToast");
        assertThat(jsp).contains("js-delete-job-form");
        assertThat(jsp).contains("js-edit-job-form");
        assertThat(jsp).contains("XMLHttpRequest");
        assertThat(jsp).doesNotContain("gsheetModalBackdrop");
        assertThat(jsp).doesNotContain("CMS Pages Directory");
        assertThat(jsp).doesNotContain("Publish / Update CMS Page");
        assertThat(jsp).doesNotContain("Cookie Consent Audit Logs");
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void returnsJsonValidationAndRedirectFallbackForAdminActions() throws Exception {
        mockMvc.perform(post("/jsp/admin/consultations/delete-selected")
                        .with(csrf())
                        .header("X-Requested-With", "XMLHttpRequest"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(org.springframework.http.MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.ok").value(false))
                .andExpect(jsonPath("$.deleted").value(0));

        mockMvc.perform(post("/jsp/admin/job-applications/delete-selected")
                        .with(csrf())
                        .header("X-Requested-With", "XMLHttpRequest"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(org.springframework.http.MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.ok").value(false));

        mockMvc.perform(post("/jsp/admin/jobs/save-all")
                        .with(csrf())
                        .header("X-Requested-With", "XMLHttpRequest"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(org.springframework.http.MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.ok").value(false))
                .andExpect(jsonPath("$.savedCount").value(0));

        mockMvc.perform(post("/jsp/admin/jobs/delete")
                        .with(csrf())
                        .param("id", "99")
                        .param("title", "Test Role"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/jsp/admin/dashboard#sec-job-openings"))
                .andExpect(flash().attributeExists("flashError"));

        mockMvc.perform(post("/jsp/admin/jobs/delete")
                        .with(csrf())
                        .header("X-Requested-With", "XMLHttpRequest")
                        .param("id", "99")
                        .param("title", "Test Role"))
                .andExpect(status().isBadGateway())
                .andExpect(content().contentTypeCompatibleWith(org.springframework.http.MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.ok").value(false))
                .andExpect(jsonPath("$.deletedId").value(99));
    }

    @Test
    void ajaxControllerReturnsOkJsonAndPreservesRedirectFallbackWhenUpstreamsSucceed() {
        org.springframework.web.client.RestTemplate mockRt = new org.springframework.web.client.RestTemplate();
        org.springframework.test.web.client.MockRestServiceServer server =
                org.springframework.test.web.client.MockRestServiceServer.bindTo(mockRt).build();

        com.senchola.admin.controller.AdminPortalController controller =
                new com.senchola.admin.controller.AdminPortalController(
                        mockRt,
                        "http://content.local",
                        "",
                        "http://inquiry.local",
                        "",
                        "internal",
                        "secret"
                );

        server.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://content.local/api/content/jobs/7"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.DELETE))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                        "{\"deleted\":true}", org.springframework.http.MediaType.APPLICATION_JSON));

        org.springframework.web.servlet.mvc.support.RedirectAttributesModelMap redirectAttrs =
                new org.springframework.web.servlet.mvc.support.RedirectAttributesModelMap();
        Object deleteAjax = controller.deleteJob(7L, "Backend Engineer", "XMLHttpRequest", redirectAttrs);
        assertThat(deleteAjax).isInstanceOf(ResponseEntity.class);
        @SuppressWarnings("unchecked")
        ResponseEntity<java.util.Map<String, Object>> deleteResp = (ResponseEntity<java.util.Map<String, Object>>) deleteAjax;
        assertThat(deleteResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(deleteResp.getBody()).containsEntry("ok", true).containsEntry("deletedId", 7L).containsEntry("jobsUpdated", true);
        server.verify();
        server.reset();

        server.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://content.local/api/content/jobs/7"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.PUT))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                        "{\"id\":7}", org.springframework.http.MediaType.APPLICATION_JSON));

        Object updateAjax = controller.updateJob(7L, "Senior Backend", "Engineering", "Remote", "Full Time", "Build APIs", true, "XMLHttpRequest", redirectAttrs);
        @SuppressWarnings("unchecked")
        ResponseEntity<java.util.Map<String, Object>> updateResp = (ResponseEntity<java.util.Map<String, Object>>) updateAjax;
        assertThat(updateResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(updateResp.getBody()).containsEntry("ok", true).containsEntry("title", "Senior Backend").containsEntry("jobsUpdated", true);
        server.verify();
        server.reset();

        server.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://inquiry.local/api/inquiries/admin/consultations/batch-delete"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.POST))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                        "{\"deleted\":2}", org.springframework.http.MediaType.APPLICATION_JSON));

        Object batchAjax = controller.deleteSelectedConsultations(List.of(10L, 11L), "XMLHttpRequest", redirectAttrs);
        @SuppressWarnings("unchecked")
        ResponseEntity<java.util.Map<String, Object>> batchResp = (ResponseEntity<java.util.Map<String, Object>>) batchAjax;
        assertThat(batchResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(batchResp.getBody()).containsEntry("ok", true).containsEntry("deleted", 2);
        server.verify();
        server.reset();

        server.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://content.local/api/content/jobs/7"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.PUT))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                        "{\"id\":7}", org.springframework.http.MediaType.APPLICATION_JSON));

        com.senchola.admin.controller.AdminPortalController.JobRowForm rowForm =
                new com.senchola.admin.controller.AdminPortalController.JobRowForm();
        rowForm.setId(7L);
        rowForm.setTitle("Senior Backend");
        rowForm.setDepartment("Engineering");
        rowForm.setLocation("Remote");
        rowForm.setEmploymentType("Full Time");
        rowForm.setDescription("Build APIs");
        rowForm.setActive(true);
        com.senchola.admin.controller.AdminPortalController.JobBatchForm batchForm =
                new com.senchola.admin.controller.AdminPortalController.JobBatchForm();
        batchForm.setRows(List.of(rowForm));
        Object saveAllAjax = controller.saveAllJobs(batchForm, "XMLHttpRequest", redirectAttrs);
        @SuppressWarnings("unchecked")
        ResponseEntity<java.util.Map<String, Object>> saveAllResp = (ResponseEntity<java.util.Map<String, Object>>) saveAllAjax;
        assertThat(saveAllResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(saveAllResp.getBody()).containsEntry("ok", true).containsEntry("savedCount", 1).containsEntry("jobsUpdated", true);
        server.verify();
        server.reset();

        server.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://inquiry.local/api/inquiries/admin/job-applications/batch-delete"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.POST))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                        "{\"deleted\":1}", org.springframework.http.MediaType.APPLICATION_JSON));

        Object jobAppBatchAjax = controller.deleteSelectedJobApplications(List.of(22L), "XMLHttpRequest", redirectAttrs);
        @SuppressWarnings("unchecked")
        ResponseEntity<java.util.Map<String, Object>> jobAppBatchResp = (ResponseEntity<java.util.Map<String, Object>>) jobAppBatchAjax;
        assertThat(jobAppBatchResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(jobAppBatchResp.getBody()).containsEntry("ok", true).containsEntry("deleted", 1);
        server.verify();
        server.reset();

        server.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://content.local/api/content/jobs/8"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.DELETE))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                        "{\"deleted\":true}", org.springframework.http.MediaType.APPLICATION_JSON));

        Object nonAjaxView = controller.deleteJob(8L, "QA Lead", null, redirectAttrs);
        assertThat(nonAjaxView).isEqualTo("redirect:/jsp/admin/dashboard#sec-job-openings");
        assertThat(redirectAttrs.getFlashAttributes()).containsKey("flashMessage");
        assertThat(redirectAttrs.getFlashAttributes().get("jobsUpdated")).isEqualTo(true);
        server.verify();
    }

    @Test
    void proxiesAttachmentsAndStatusUpdatesThroughFallbackWhenPrimaryLoadBalancerFails() {
        org.springframework.web.client.RestTemplate failingPrimary = new org.springframework.web.client.RestTemplate();
        org.springframework.test.web.client.MockRestServiceServer primaryServer =
                org.springframework.test.web.client.MockRestServiceServer.bindTo(failingPrimary).build();

        com.senchola.admin.controller.AdminPortalController controller =
                new com.senchola.admin.controller.AdminPortalController(
                        failingPrimary,
                        "http://inquiry.local",
                        "",
                        "http://inquiry.local",
                        "",
                        "internal",
                        "secret"
                );

        primaryServer.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://inquiry.local/api/inquiries/admin/consultations/5/attachment"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.GET))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withStatus(HttpStatus.NOT_FOUND));

        ResponseEntity<byte[]> notFoundResp = controller.viewConsultationAttachment(5L, false);
        assertThat(notFoundResp.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        primaryServer.verify();
        primaryServer.reset();

        primaryServer.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://inquiry.local/api/inquiries/admin/job-applications/9/resume?download=true"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.GET))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withServerError());

        ResponseEntity<byte[]> badGwResp = controller.viewJobApplicationResume(9L, true);
        assertThat(badGwResp.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
        primaryServer.verify();
        primaryServer.reset();

        primaryServer.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo("http://inquiry.local/api/inquiries/admin/consultations/5/status"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.POST))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(
                        "{\"status\":\"CONTACTED\"}", org.springframework.http.MediaType.APPLICATION_JSON));

        org.springframework.web.servlet.mvc.support.RedirectAttributesModelMap redirectAttrs =
                new org.springframework.web.servlet.mvc.support.RedirectAttributesModelMap();
        String statusRedirect = controller.updateConsultationStatus(5L, "CONTACTED", redirectAttrs);
        assertThat(statusRedirect).isEqualTo("redirect:/jsp/admin/dashboard");
        assertThat(redirectAttrs.getFlashAttributes()).containsKey("flashMessage");
        primaryServer.verify();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void rendersPopulatedInteractiveSheetViewForConsultationsAndCandidates() throws Exception {
        mockMvc.perform(get("/jsp/admin/consultations/sheet-view"))
                .andExpect(status().isOk())
                .andExpect(view().name("sheet-view"))
                .andExpect(model().attribute("sheetTarget", "consultations"))
                .andExpect(forwardedUrl("/WEB-INF/jsp/sheet-view.jsp"));

        mockMvc.perform(get("/jsp/admin/job-applications/sheet-view"))
                .andExpect(status().isOk())
                .andExpect(view().name("sheet-view"))
                .andExpect(model().attribute("sheetTarget", "job-applications"))
                .andExpect(forwardedUrl("/WEB-INF/jsp/sheet-view.jsp"));
    }

    @Test
    void compilesDashboardAndSheetViewJspsOverRealTomcatHttp() {
        ResponseEntity<String> loginGet = restTemplate.getForEntity("/jsp/login", String.class);
        assertThat(loginGet.getStatusCode()).isEqualTo(HttpStatus.OK);
        Matcher csrfMatcher = Pattern.compile("name=\"_csrf\"\\s+value=\"([^\"]+)\"").matcher(loginGet.getBody());
        assertThat(csrfMatcher.find()).isTrue();
        String csrf = csrfMatcher.group(1);

        List<String> setCookies = loginGet.getHeaders().getOrEmpty(org.springframework.http.HttpHeaders.SET_COOKIE);
        String cookieHeader = String.join("; ", setCookies.stream().map(c -> c.split(";", 2)[0]).toList());

        org.springframework.http.HttpHeaders postHeaders = new org.springframework.http.HttpHeaders();
        postHeaders.setContentType(org.springframework.http.MediaType.APPLICATION_FORM_URLENCODED);
        postHeaders.set(org.springframework.http.HttpHeaders.COOKIE, cookieHeader);
        org.springframework.util.MultiValueMap<String, String> form = new org.springframework.util.LinkedMultiValueMap<>();
        form.add("_csrf", csrf);
        form.add("username", "admin");
        form.add("password", "Senchola@2026");

        ResponseEntity<String> loginPost = restTemplate.exchange(
                "/jsp/login",
                org.springframework.http.HttpMethod.POST,
                new org.springframework.http.HttpEntity<>(form, postHeaders),
                String.class
        );
        assertThat(loginPost.getStatusCode().is3xxRedirection()).isTrue();
        assertThat(String.valueOf(loginPost.getHeaders().getLocation())).contains("/jsp/admin/dashboard");
        List<String> authCookies = loginPost.getHeaders().getOrEmpty(org.springframework.http.HttpHeaders.SET_COOKIE);
        String authCookieHeader = authCookies.isEmpty()
                ? cookieHeader
                : String.join("; ", authCookies.stream().map(c -> c.split(";", 2)[0]).toList());

        org.springframework.http.HttpHeaders authHeaders = new org.springframework.http.HttpHeaders();
        authHeaders.set(org.springframework.http.HttpHeaders.COOKIE, authCookieHeader);

        ResponseEntity<String> dashResp = restTemplate.exchange(
                "/jsp/admin/dashboard",
                org.springframework.http.HttpMethod.GET,
                new org.springframework.http.HttpEntity<>(authHeaders),
                String.class
        );
        assertThat(dashResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(String.valueOf(dashResp.getHeaders().getCacheControl())).contains("no-store");
        assertThat(dashResp.getBody()).contains("section-banner");
        assertThat(dashResp.getBody()).contains("filter-bar");
        assertThat(dashResp.getBody()).contains("Google Sheet View");
        assertThat(dashResp.getBody()).contains("Book Free Consultation Only");
        assertThat(dashResp.getBody()).doesNotContain("gsheetModalBackdrop");
        assertThat(dashResp.getBody()).doesNotContain("CMS Pages Directory");
        assertThat(dashResp.getBody()).doesNotContain("Publish / Update CMS Page");
        assertThat(dashResp.getBody()).doesNotContain("Cookie Consent Audit Logs");

        ResponseEntity<String> cSheetResp = restTemplate.exchange(
                "/jsp/admin/consultations/sheet-view",
                org.springframework.http.HttpMethod.GET,
                new org.springframework.http.HttpEntity<>(authHeaders),
                String.class
        );
        assertThat(cSheetResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(cSheetResp.getBody()).contains("liveSpreadsheetTable");
        assertThat(cSheetResp.getBody()).contains("No consultation records found in the database yet");
        assertThat(cSheetResp.getBody()).doesNotContain("docs.google.com/spreadsheets/create");

        ResponseEntity<String> jSheetResp = restTemplate.exchange(
                "/jsp/admin/job-applications/sheet-view",
                org.springframework.http.HttpMethod.GET,
                new org.springframework.http.HttpEntity<>(authHeaders),
                String.class
        );
        assertThat(jSheetResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(jSheetResp.getBody()).contains("sechola_candidates");
        assertThat(jSheetResp.getBody()).contains("No candidate job applications found in the database yet");
        assertThat(jSheetResp.getBody()).doesNotContain("docs.google.com/spreadsheets/create");
    }
}
