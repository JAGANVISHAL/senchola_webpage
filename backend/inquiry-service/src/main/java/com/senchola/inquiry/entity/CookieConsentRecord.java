package com.senchola.inquiry.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "cookie_consents")
public class CookieConsentRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String consentId;

    @Column(nullable = false)
    private boolean necessary = true;

    @Column(nullable = false)
    private boolean functional;

    @Column(nullable = false)
    private boolean analytics;

    @Column(nullable = false)
    private boolean marketing;

    @Column(length = 80)
    private String ipHash;

    @Column(length = 300)
    private String userAgent;

    @Column(nullable = false)
    private Instant consentedAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getConsentId() { return consentId; }
    public void setConsentId(String consentId) { this.consentId = consentId; }

    public boolean isNecessary() { return necessary; }
    public void setNecessary(boolean necessary) { this.necessary = necessary; }

    public boolean isFunctional() { return functional; }
    public void setFunctional(boolean functional) { this.functional = functional; }

    public boolean isAnalytics() { return analytics; }
    public void setAnalytics(boolean analytics) { this.analytics = analytics; }

    public boolean isMarketing() { return marketing; }
    public void setMarketing(boolean marketing) { this.marketing = marketing; }

    public String getIpHash() { return ipHash; }
    public void setIpHash(String ipHash) { this.ipHash = ipHash; }

    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }

    public Instant getConsentedAt() { return consentedAt; }
    public void setConsentedAt(Instant consentedAt) { this.consentedAt = consentedAt; }
}
