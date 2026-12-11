package com.senchola.inquiry.service;

import com.senchola.inquiry.entity.ConsultationRequest;
import com.senchola.inquiry.entity.JobApplication;
import com.senchola.inquiry.entity.RefundRequest;
import com.senchola.inquiry.service.SecureFileStorageService.StoredFile;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.Locale;

/**
 * Dispatches form submission notifications and optional client acknowledgements via Gmail SMTP.
 */
@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);
    private static final DateTimeFormatter TS_FMT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss z", Locale.ENGLISH).withZone(ZoneId.systemDefault());

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean mailEnabled;
    private final String smtpUsername;
    private final String smtpPassword;
    private final String fromAddress;
    private final String adminToAddress;
    private final boolean sendClientConfirmation;

    public EmailNotificationService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.mail.enabled:true}") boolean mailEnabled,
            @Value("${spring.mail.username:}") String smtpUsername,
            @Value("${spring.mail.password:}") String smtpPassword,
            @Value("${app.mail.from:no-reply@senchola.com}") String fromAddress,
            @Value("${app.mail.to:Sales@senchola.com}") String adminToAddress,
            @Value("${app.mail.send-client-confirmation:true}") boolean sendClientConfirmation
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailEnabled = mailEnabled;
        this.smtpUsername = smtpUsername == null ? "" : smtpUsername.trim();
        this.smtpPassword = smtpPassword == null ? "" : smtpPassword.trim();
        this.fromAddress = !this.smtpUsername.isEmpty() ? this.smtpUsername : fromAddress.trim();
        this.adminToAddress = adminToAddress == null ? "" : adminToAddress.trim();
        this.sendClientConfirmation = sendClientConfirmation;
    }

    public boolean isConfigured() {
        return mailEnabled
                && mailSenderProvider.getIfAvailable() != null
                && !smtpUsername.isEmpty()
                && !smtpPassword.isEmpty()
                && parseRecipients(adminToAddress).length > 0;
    }

    public String getAdminToAddress() {
        return adminToAddress;
    }

    public boolean isMailEnabled() {
        return mailEnabled;
    }

    public static String[] parseRecipients(String rawAddresses) {
        if (rawAddresses == null || rawAddresses.isBlank()) {
            return new String[0];
        }
        return Arrays.stream(rawAddresses.split("[,;]+"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toArray(String[]::new);
    }

    private String primaryReplyToAddress() {
        String[] recipients = parseRecipients(adminToAddress);
        return recipients.length > 0 ? recipients[0] : fromAddress;
    }

    public EmailDispatchResult sendConsultationNotification(ConsultationRequest req, StoredFile storedFile) {
        String subject = "[Senchola Consultation " + req.getReferenceId() + "] " + req.getName();
        String body = """
                New Consultation Request Submitted on Senchola Website
                ------------------------------------------------------
                Reference ID : %s
                Name         : %s
                Email        : %s
                Phone        : %s
                Attachment   : %s
                Submitted At : %s

                Project Brief:
                %s
                """.formatted(
                req.getReferenceId(),
                req.getName(),
                req.getEmail(),
                req.getPhone(),
                storedFile != null ? storedFile.originalName() + " (" + storedFile.sizeBytes() + " bytes)" : "None",
                TS_FMT.format(req.getCreatedAt()),
                req.getProjectBrief()
        );

        byte[] attachmentData = storedFile != null ? storedFile.data() : null;
        String attachmentName = storedFile != null ? storedFile.originalName() : null;
        EmailDispatchResult adminResult = dispatchEmail(adminToAddress, req.getEmail(), subject, body, attachmentName, attachmentData);

        if (adminResult.sent() && sendClientConfirmation) {
            String replyBody = """
                    Hi %s,

                    Thank you for contacting Senchola Technology Solutions!
                    We have received your consultation request (Ref #%s). Our engineering architects will respond within 8 business hours.

                    Summary Submitted:
                    - Email: %s
                    - Phone: %s
                    - Project Brief: %s

                    Regards,
                    Senchola Technology Solutions
                    """.formatted(req.getName(), req.getReferenceId(), req.getEmail(), req.getPhone(), req.getProjectBrief());
            dispatchEmail(req.getEmail(), primaryReplyToAddress(), "We received your request (Ref #" + req.getReferenceId() + ")", replyBody, null, null);
        }
        return adminResult;
    }

    public EmailDispatchResult sendJobApplicationNotification(JobApplication app, StoredFile resumeFile) {
        String subject = "[Senchola Career " + app.getApplicationRef() + "] " + app.getFullName() + " - " + app.getJobTitle();
        String body = """
                New Job Application Submitted on Senchola Careers
                ------------------------------------------------
                Application Ref : %s
                Position        : %s
                Applicant Name  : %s
                Email           : %s
                Mobile Number   : %s
                Degree          : %s
                College Name    : %s
                Experience      : %s
                Resume          : %s
                Submitted At    : %s

                Skills & Cover Note:
                %s
                """.formatted(
                app.getApplicationRef(),
                app.getJobTitle(),
                app.getFullName(),
                app.getEmail(),
                app.getPhone().isBlank() ? "Not provided" : app.getPhone(),
                app.getDegree() == null || app.getDegree().isBlank() ? "Not provided" : app.getDegree(),
                app.getCollegeName() == null || app.getCollegeName().isBlank() ? "Not provided" : app.getCollegeName(),
                app.getExperience() == null || app.getExperience().isBlank() ? "Not provided" : app.getExperience(),
                resumeFile != null ? resumeFile.originalName() : "None",
                TS_FMT.format(app.getCreatedAt()),
                app.getCoverNote().isBlank() ? "Not provided" : app.getCoverNote()
        );

        byte[] resumeBytes = resumeFile != null ? resumeFile.data() : null;
        String resumeName = resumeFile != null ? resumeFile.originalName() : null;
        EmailDispatchResult adminResult = dispatchEmail(adminToAddress, app.getEmail(), subject, body, resumeName, resumeBytes);

        if (adminResult.sent() && sendClientConfirmation) {
            String replyBody = """
                    Hi %s,

                    Thank you for applying for %s at Senchola Technology Solutions (Ref #%s).
                    Our recruitment team has received your details and will review your profile shortly.

                    Regards,
                    Senchola Talent Team
                    """.formatted(app.getFullName(), app.getJobTitle(), app.getApplicationRef());
            dispatchEmail(app.getEmail(), primaryReplyToAddress(), "Application received: " + app.getJobTitle() + " (Ref #" + app.getApplicationRef() + ")", replyBody, null, null);
        }
        return adminResult;
    }

    public EmailDispatchResult sendRefundRequestNotification(RefundRequest rr) {
        String subject = "[Senchola Refund Ticket " + rr.getTicketId() + "] " + rr.getClientName();
        String body = """
                New Refund / Cancellation Request Submitted
                -------------------------------------------
                Ticket ID       : %s
                Client Name     : %s
                Billing Email   : %s
                Invoice / Ref   : %s
                Engagement Type : %s
                Submitted At    : %s

                Reason & Details:
                %s
                """.formatted(
                rr.getTicketId(),
                rr.getClientName(),
                rr.getEmail(),
                rr.getInvoiceNumber(),
                rr.getEngagementType(),
                TS_FMT.format(rr.getCreatedAt()),
                rr.getReason()
        );

        EmailDispatchResult adminResult = dispatchEmail(adminToAddress, rr.getEmail(), subject, body, null, null);
        if (adminResult.sent() && sendClientConfirmation) {
            String replyBody = """
                    Hi %s,

                    Your refund/cancellation request (Ticket #%s, Invoice %s) has been logged for review.
                    Our Finance & Account team will respond within 3 business days.

                    Regards,
                    Senchola Finance & Accounts
                    """.formatted(rr.getClientName(), rr.getTicketId(), rr.getInvoiceNumber());
            dispatchEmail(rr.getEmail(), primaryReplyToAddress(), "Refund Ticket Logged (#" + rr.getTicketId() + ")", replyBody, null, null);
        }
        return adminResult;
    }

    private EmailDispatchResult dispatchEmail(
            String to,
            String replyTo,
            String subject,
            String body,
            String attachmentName,
            byte[] attachmentData
    ) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        String[] recipients = parseRecipients(to);
        boolean hasAttachment = attachmentData != null && attachmentData.length > 0 && attachmentName != null;
        String safeSubject = sanitizeHeader(subject);
        if (!isConfigured() || mailSender == null || recipients.length == 0) {
            log.info("Gmail SMTP credentials (GMAIL_USER / GMAIL_APP_PASSWORD) not configured; skipping live send for '{}'.", safeSubject);
            return new EmailDispatchResult(false, "Gmail SMTP pending configuration (.env GMAIL_USER / GMAIL_APP_PASSWORD)");
        }
        try {
            MimeMessage mime = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mime, hasAttachment, StandardCharsets.UTF_8.name());
            helper.setFrom(sanitizeHeader(fromAddress));
            helper.setTo(recipients);
            String[] replyToList = parseRecipients(sanitizeHeader(replyTo));
            if (replyToList.length > 0) {
                helper.setReplyTo(replyToList[0]);
            }
            helper.setSubject(safeSubject);
            helper.setText(body, false);
            if (hasAttachment) {
                helper.addAttachment(sanitizeHeader(attachmentName), new ByteArrayResource(attachmentData));
            }
            mailSender.send(mime);
            log.info("Gmail email sent to '{}' with subject '{}'.", to, safeSubject);
            return new EmailDispatchResult(true, "Emailed to " + to);
        } catch (Exception ex) {
            log.error("Failed sending Gmail email for '{}': {}", safeSubject, ex.getMessage());
            return new EmailDispatchResult(false, "Saved in DB, email failed: " + ex.getMessage());
        }
    }

    private static String sanitizeHeader(String value) {
        return value == null ? "" : value.replace('\r', ' ').replace('\n', ' ').trim();
    }

    public record EmailDispatchResult(boolean sent, String detail) {}
}
