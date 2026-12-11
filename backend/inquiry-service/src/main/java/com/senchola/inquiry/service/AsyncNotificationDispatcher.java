package com.senchola.inquiry.service;

import com.senchola.inquiry.entity.ConsultationRequest;
import com.senchola.inquiry.entity.JobApplication;
import com.senchola.inquiry.entity.RefundRequest;
import com.senchola.inquiry.service.SecureFileStorageService.StoredFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Offloads external Gmail SMTP and Google Sheets webhook I/O from Tomcat HTTP request threads
 * so concurrent form submissions return immediately after MySQL persistence.
 */
@Service
public class AsyncNotificationDispatcher {

    private static final Logger log = LoggerFactory.getLogger(AsyncNotificationDispatcher.class);

    private final EmailNotificationService emailService;
    private final GoogleSheetsSyncService sheetsSyncService;

    public AsyncNotificationDispatcher(
            EmailNotificationService emailService,
            GoogleSheetsSyncService sheetsSyncService
    ) {
        this.emailService = emailService;
        this.sheetsSyncService = sheetsSyncService;
    }

    @Async("notificationExecutor")
    public void dispatchConsultationEmail(ConsultationRequest req, StoredFile storedFile) {
        try {
            emailService.sendConsultationNotification(req, storedFile);
        } catch (Exception ex) {
            log.warn("Async consultation email failed for ref {}: {}", req.getReferenceId(), ex.getMessage());
        }
    }

    @Async("notificationExecutor")
    public void dispatchJobApplicationNotifications(
            JobApplication app,
            StoredFile storedFile,
            boolean sendEmail,
            boolean syncSheet
    ) {
        if (sendEmail) {
            try {
                emailService.sendJobApplicationNotification(app, storedFile);
            } catch (Exception ex) {
                log.warn("Async job application email failed for ref {}: {}", app.getApplicationRef(), ex.getMessage());
            }
        }
        if (syncSheet) {
            try {
                sheetsSyncService.syncCandidate(app);
            } catch (Exception ex) {
                log.warn("Async Google Sheets sync failed for ref {}: {}", app.getApplicationRef(), ex.getMessage());
            }
        }
    }

    @Async("notificationExecutor")
    public void dispatchRefundEmail(RefundRequest rr) {
        try {
            emailService.sendRefundRequestNotification(rr);
        } catch (Exception ex) {
            log.warn("Async refund notification failed for ticket {}: {}", rr.getTicketId(), ex.getMessage());
        }
    }
}
