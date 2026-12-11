package com.senchola.inquiry;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.io.ByteArrayOutputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "eureka.client.enabled=false",
        "spring.datasource.url=jdbc:h2:mem:inquirytest;DB_CLOSE_DELAY=-1",
        "app.upload.dir=./target/test-uploads"
})
class InquiryServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void acceptsValidConsultationAndRejectsUnsafeUpload() throws Exception {
        MockMultipartFile validPdf = new MockMultipartFile(
                "attachment", "rfp.pdf", "application/pdf", "%PDF-1.4\nSample RFP PDF".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(validPdf)
                        .param("name", "Aarav Sharma")
                        .param("email", "aarav@example.com")
                        .param("phone", "+91 98765 43210")
                        .param("projectBrief", "Need Java Spring Boot microservices with ReactJS frontend."))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.referenceId", startsWith("SC-")))
                .andExpect(jsonPath("$.status", is("NEW")))
                .andExpect(jsonPath("$.emailSent", is(false)));

        MockMultipartFile unsafeExe = new MockMultipartFile(
                "attachment", "malware.exe", "application/octet-stream", "MZ".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(unsafeExe)
                        .param("name", "Test User")
                        .param("email", "test@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Testing attachment allowlist rejection behavior."))
                .andExpect(status().isBadRequest());

        MockMultipartFile disguisedMalwarePdf = new MockMultipartFile(
                "attachment", "invoice.pdf", "application/pdf", "MZ\u0090\u0000disguised".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(disguisedMalwarePdf)
                        .param("name", "Attacker")
                        .param("email", "evil@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Attempting executable disguised with pdf extension."))
                .andExpect(status().isBadRequest());

        MockMultipartFile activeScriptTxt = new MockMultipartFile(
                "attachment", "notes.txt", "text/plain", "<script>alert(1)</script>".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(activeScriptTxt)
                        .param("name", "Script Kid")
                        .param("email", "xss@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Attempting script payload inside plain text file."))
                .andExpect(status().isBadRequest());
    }

    @Test
    void persistsJobApplicationAndAllowsAdminStatusUpdate() throws Exception {
        MockMultipartFile resumePdf = new MockMultipartFile(
                "resume", "cv.pdf", "application/pdf", "%PDF-1.4\nSample Resume PDF".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/job-applications")
                        .file(resumePdf)
                        .param("jobTitle", "Java Full Stack Developer")
                        .param("fullName", "Priya Nair")
                        .param("email", "priya@example.com")
                        .param("phone", "+91 98765 11111")
                        .param("degree", "B.E. Computer Science & Engineering (CSE)")
                        .param("collegeName", "Anna University — College of Engineering Guindy (CEG), Chennai")
                        .param("experience", "2 - 4 Years")
                        .param("coverNote", "4+ years Java 17, Spring Boot & ReactJS."))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.applicationRef", startsWith("JOB-")))
                .andExpect(jsonPath("$.status", is("RECEIVED")))
                .andExpect(jsonPath("$.emailSent", is(false)))
                .andExpect(jsonPath("$.sheetsSynced", is(false)));
    }

    @Test
    void persistsRefundRequestAndSetsHttpOnlyConsentCookie() throws Exception {
        MvcResult refundRes = mockMvc.perform(post("/api/inquiries/refund-requests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"clientName\":\"Acme Corp\",\"email\":\"billing@acme.com\",\"invoiceNumber\":\"INV-2026-101\",\"engagementType\":\"Milestone Software Development\",\"reason\":\"Milestone 2 scope cancelled before kickoff.\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ticketId", startsWith("REF-")))
                .andExpect(jsonPath("$.status", is("PENDING_REVIEW")))
                .andReturn();

        mockMvc.perform(post("/api/cookies/consent")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"necessary\":true,\"functional\":true,\"analytics\":true,\"marketing\":false}"))
                .andExpect(status().isOk())
                .andExpect(header().string("Set-Cookie", allOf(
                        containsString("senchola_consent_id="),
                        containsString("HttpOnly"),
                        containsString("SameSite=Lax")
                )))
                .andExpect(jsonPath("$.analytics", is(true)));
    }

    @Test
    void enforcesAdminAuthOnSummaryEndpoint() throws Exception {
        mockMvc.perform(get("/api/inquiries/admin/summary"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void allowsAuthenticatedAdminToInspectSummary() throws Exception {
        mockMvc.perform(get("/api/inquiries/admin/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.counts", is(notNullValue())))
                .andExpect(jsonPath("$.mailStatus.configured", is(false)));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void allowsAuthenticatedAdminToViewConsultationPdfInlineAndDownload() throws Exception {
        MockMultipartFile pdf = new MockMultipartFile(
                "attachment", "brief.pdf", "application/pdf", "%PDF-1.4\n%Sample".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(pdf)
                        .param("name", "Kiran Rao")
                        .param("email", "kiran@example.com")
                        .param("phone", "+91 98765 22222")
                        .param("projectBrief", "Need PDF preview verification in admin portal."))
                .andExpect(status().isCreated());

        MvcResult summaryRes = mockMvc.perform(get("/api/inquiries/admin/summary"))
                .andExpect(status().isOk())
                .andExpect(content().string(not(containsString("attachmentData"))))
                .andReturn();
        String json = summaryRes.getResponse().getContentAsString();
        String idMatch = json.replaceAll("(?s).*\"id\":(\\d+),\"referenceId\":\"SC-[^\"]+\",\"name\":\"Kiran Rao\".*", "$1");

        org.assertj.core.api.Assertions.assertThat(
                java.nio.file.Files.exists(java.nio.file.Paths.get("./target/test-uploads"))
        ).isFalse();

        mockMvc.perform(get("/api/inquiries/admin/consultations/" + idMatch + "/attachment"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andExpect(header().string("Content-Disposition", allOf(containsString("inline"), containsString("brief.pdf"))))
                .andExpect(header().string("Content-Security-Policy", containsString("frame-ancestors 'self'")));

        mockMvc.perform(get("/api/inquiries/admin/consultations/" + idMatch + "/attachment?download=true"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", allOf(containsString("attachment"), containsString("brief.pdf"))));
    }

    @Test
    void parsesSingleAndMultipleCompanyRecipientsCleanly() {
        org.assertj.core.api.Assertions.assertThat(
                com.senchola.inquiry.service.EmailNotificationService.parseRecipients("sencholatechnology@gmail.com")
        ).containsExactly("sencholatechnology@gmail.com");

        org.assertj.core.api.Assertions.assertThat(
                com.senchola.inquiry.service.EmailNotificationService.parseRecipients("sencholatechnology@gmail.com, Sales@senchola.com ; hr@senchola.com")
        ).containsExactly("sencholatechnology@gmail.com", "Sales@senchola.com", "hr@senchola.com");
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void exportsConsultationsAndCandidatesAsValidXlsxAndCsv() throws Exception {
        MvcResult xlsxRes = mockMvc.perform(get("/api/inquiries/admin/consultations/export?format=xlsx"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString("senchola-consultations.xlsx")))
                .andReturn();
        byte[] xlsxBytes = xlsxRes.getResponse().getContentAsByteArray();
        org.assertj.core.api.Assertions.assertThat(xlsxBytes.length).isGreaterThan(500);
        org.assertj.core.api.Assertions.assertThat(xlsxBytes[0]).isEqualTo((byte) 'P');
        org.assertj.core.api.Assertions.assertThat(xlsxBytes[1]).isEqualTo((byte) 'K');

        mockMvc.perform(get("/api/inquiries/admin/consultations/export?format=csv"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString("senchola-consultations.csv")))
                .andExpect(content().string(containsString("Submitted Date & Time")));

        mockMvc.perform(get("/api/inquiries/admin/job-applications/export?format=xlsx"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString("sechola_candidates.xlsx")));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void allowsAuthenticatedAdminToBatchDeleteConsultationsAndJobApplications() throws Exception {
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .param("name", "Delete Target Consult")
                        .param("email", "del-consult@example.com")
                        .param("phone", "9876543211")
                        .param("projectBrief", "Temporary consultation row for batch delete verification."))
                .andExpect(status().isCreated());

        MockMultipartFile cvPdf = new MockMultipartFile(
                "resume", "del-cv.pdf", "application/pdf", "%PDF-1.4\nSample Resume".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/job-applications")
                        .file(cvPdf)
                        .param("jobTitle", "Software Engineer")
                        .param("fullName", "Delete Target Candidate")
                        .param("email", "del-cand@example.com")
                        .param("phone", "9876543212")
                        .param("degree", "B.E. CSE")
                        .param("collegeName", "Anna University")
                        .param("experience", "Fresher"))
                .andExpect(status().isCreated());

        MvcResult summaryRes = mockMvc.perform(get("/api/inquiries/admin/summary"))
                .andExpect(status().isOk())
                .andReturn();
        String json = summaryRes.getResponse().getContentAsString();
        String consultId = json.replaceAll("(?s).*\"id\":(\\d+),\"referenceId\":\"SC-[^\"]+\",\"name\":\"Delete Target Consult\".*", "$1");
        String jobAppId = json.replaceAll("(?s).*\"id\":(\\d+),\"applicationRef\":\"JOB-[^\"]+\",\"jobId\":[^,]*,\"jobTitle\":\"Software Engineer\",\"fullName\":\"Delete Target Candidate\".*", "$1");

        mockMvc.perform(post("/api/inquiries/admin/consultations/batch-delete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ids\":[" + consultId + "]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted", is(1)));

        mockMvc.perform(post("/api/inquiries/admin/job-applications/batch-delete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ids\":[" + jobAppId + "]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted", is(1)));
    }

    @Test
    void rejectsArchiveMalwareActivePdfAndScriptPayloads() throws Exception {
        ByteArrayOutputStream zipBaos = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(zipBaos)) {
            zos.putNextEntry(new ZipEntry("payload.exe"));
            zos.write("MZ".getBytes());
            zos.closeEntry();
        }
        MockMultipartFile evilZip = new MockMultipartFile(
                "attachment", "docs.zip", "application/zip", zipBaos.toByteArray()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(evilZip)
                        .param("name", "Security Checker")
                        .param("email", "sec@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Testing zip inner executable rejection."))
                .andExpect(status().isBadRequest());

        MockMultipartFile jsPdf = new MockMultipartFile(
                "attachment", "trap.pdf", "application/pdf", "%PDF-1.4\n/Type /Action /S /JavaScript (app.alert(1))".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(jsPdf)
                        .param("name", "Security Checker")
                        .param("email", "sec2@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Testing embedded JavaScript PDF rejection."))
                .andExpect(status().isBadRequest());

        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .param("name", "XSS Tester")
                        .param("email", "xss@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Project brief with <script>alert(1)</script> injection."))
                .andExpect(status().isBadRequest());

        MockMultipartFile doubleExtPdf = new MockMultipartFile(
                "attachment", "invoice.exe.pdf", "application/pdf", "%PDF-1.4\nBenign header".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(doubleExtPdf)
                        .param("name", "Sec Tester")
                        .param("email", "sec3@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Double extension disguised malware test payload."))
                .andExpect(status().isBadRequest());

        MockMultipartFile hexObfPdf = new MockMultipartFile(
                "attachment", "obf.pdf", "application/pdf", "%PDF-1.4\n/OpenAction /S /J#61vaScript".getBytes()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(hexObfPdf)
                        .param("name", "Sec Tester")
                        .param("email", "sec4@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Hex obfuscated PDF JavaScript payload test."))
                .andExpect(status().isBadRequest());

        byte[] oleMacro = new byte[64];
        byte[] oleSig = new byte[]{(byte) 0xD0, (byte) 0xCF, 0x11, (byte) 0xE0, (byte) 0xA1, (byte) 0xB1, 0x1A, (byte) 0xE1};
        System.arraycopy(oleSig, 0, oleMacro, 0, oleSig.length);
        byte[] macroStr = "AutoOpen powershell -enc AAA".getBytes();
        System.arraycopy(macroStr, 0, oleMacro, 16, macroStr.length);
        MockMultipartFile macroDoc = new MockMultipartFile(
                "attachment", "brief.doc", "application/msword", oleMacro
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(macroDoc)
                        .param("name", "Sec Tester")
                        .param("email", "sec5@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "OLE Word macro malware payload test."))
                .andExpect(status().isBadRequest());

        ByteArrayOutputStream lnkZip = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(lnkZip)) {
            zos.putNextEntry(new ZipEntry("shortcut.lnk"));
            zos.write("LNK".getBytes());
            zos.closeEntry();
        }
        MockMultipartFile badArchive = new MockMultipartFile(
                "attachment", "pack.zip", "application/zip", lnkZip.toByteArray()
        );
        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .file(badArchive)
                        .param("name", "Sec Tester")
                        .param("email", "sec6@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Dangerous lnk file inside zip archive test."))
                .andExpect(status().isBadRequest());

        mockMvc.perform(multipart("/api/inquiries/consultations")
                        .param("name", "SSTI Tester")
                        .param("email", "sec7@example.com")
                        .param("phone", "9876543210")
                        .param("projectBrief", "Payload ${jndi:ldap://127.0.0.1:9999/a} injection probe."))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("disallowed")));

        // Real compressed multi-stream PDF resume (with random /aa /js bytes inside FlateDecode stream) must succeed
        String multiStreamPdf = "%PDF-1.7\n1 0 obj << /Length 48 >>\nstream\n\u0078\u009c/aa/js#61binData_sample_font_stream\nendstream\nendobj\n%%EOF";
        MockMultipartFile realStyleResume = new MockMultipartFile(
                "resume", "Jagan.React.JS.Resume.pdf", "application/pdf", multiStreamPdf.getBytes(java.nio.charset.StandardCharsets.ISO_8859_1)
        );
        mockMvc.perform(multipart("/api/inquiries/job-applications")
                        .file(realStyleResume)
                        .param("jobTitle", "Java Full Stack Developer")
                        .param("fullName", "Jagan Vishal")
                        .param("email", "jagan@example.com")
                        .param("phone", "+91 98765 43210")
                        .param("degree", "B.E. Computer Science & Engineering (CSE)")
                        .param("collegeName", "Anna University, Chennai")
                        .param("experience", "Fresher")
                        .param("coverNote", "Built dashboards with React, <svg> charts, Spring Boot & MySQL."))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.applicationRef", startsWith("JOB-")));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void enforcesJobApplicationNoMailPolicyAndValidatesGoogleSheetsUrls() throws Exception {
        mockMvc.perform(multipart("/api/inquiries/job-applications")
                        .param("jobTitle", "QA Engineer")
                        .param("fullName", "Meera Krishnan")
                        .param("email", "meera@example.com")
                        .param("phone", "9876500112"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.emailSent", is(false)))
                .andExpect(jsonPath("$.emailStatus", is("DISABLED_BY_POLICY")));

        mockMvc.perform(post("/api/inquiries/admin/google-sheets/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"webhookUrl\":\"http://127.0.0.1:8080/internal\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/inquiries/admin/google-sheets/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"candidatesSheetUrl\":\"https://docs.google.com/spreadsheets/d/test123/edit\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.candidatesSheetUrl", is("https://docs.google.com/spreadsheets/d/test123/edit")));

        mockMvc.perform(post("/api/inquiries/admin/google-sheets/sync?target=job-applications"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.synced", is(true)))
                .andExpect(jsonPath("$.sheetUrl", is("https://docs.google.com/spreadsheets/d/test123/edit")));
    }
}
