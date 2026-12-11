package com.senchola.inquiry.entity;

import jakarta.persistence.*;
import java.time.Instant;

/**
 * Persisted admin settings for Google Sheets integration so admins can connect
 * a spreadsheet URL or Apps Script webhook directly from the Admin Portal.
 */
@Entity
@Table(name = "google_sheets_config")
public class GoogleSheetsConfig {

    @Id
    private Long id = 1L;

    @Column(length = 600)
    private String webhookUrl = "";

    @Column(length = 600)
    private String consultationsSheetUrl = "";

    @Column(length = 600)
    private String candidatesSheetUrl = "";

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getWebhookUrl() { return webhookUrl; }
    public void setWebhookUrl(String webhookUrl) { this.webhookUrl = webhookUrl; }

    public String getConsultationsSheetUrl() { return consultationsSheetUrl; }
    public void setConsultationsSheetUrl(String consultationsSheetUrl) { this.consultationsSheetUrl = consultationsSheetUrl; }

    public String getCandidatesSheetUrl() { return candidatesSheetUrl; }
    public void setCandidatesSheetUrl(String candidatesSheetUrl) { this.candidatesSheetUrl = candidatesSheetUrl; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
