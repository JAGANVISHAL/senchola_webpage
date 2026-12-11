package com.senchola.inquiry.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "consultation_requests")
public class ConsultationRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String referenceId;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 180)
    private String email;

    @Column(nullable = false, length = 40)
    private String phone;

    @Lob
    @Column(nullable = false, length = 65535)
    private String projectBrief;

    @Column(length = 260)
    private String attachmentOriginalName;

    @Column(length = 260)
    private String attachmentStorageName;

    @JsonIgnore
    @Lob
    @Column(length = 100_000_000)
    private byte[] attachmentData;

    private Long attachmentSize;

    @Column(nullable = false, length = 30)
    private String status = "NEW";

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getReferenceId() { return referenceId; }
    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getProjectBrief() { return projectBrief; }
    public void setProjectBrief(String projectBrief) { this.projectBrief = projectBrief; }

    public String getAttachmentOriginalName() { return attachmentOriginalName; }
    public void setAttachmentOriginalName(String attachmentOriginalName) { this.attachmentOriginalName = attachmentOriginalName; }

    public String getAttachmentStorageName() { return attachmentStorageName; }
    public void setAttachmentStorageName(String attachmentStorageName) { this.attachmentStorageName = attachmentStorageName; }

    public byte[] getAttachmentData() { return attachmentData; }
    public void setAttachmentData(byte[] attachmentData) { this.attachmentData = attachmentData; }

    public boolean isHasAttachment() {
        return attachmentOriginalName != null && !attachmentOriginalName.isBlank()
                && ((attachmentData != null && attachmentData.length > 0)
                    || (attachmentStorageName != null && !attachmentStorageName.isBlank()));
    }

    public Long getAttachmentSize() { return attachmentSize; }
    public void setAttachmentSize(Long attachmentSize) { this.attachmentSize = attachmentSize; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
