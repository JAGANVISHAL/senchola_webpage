package com.senchola.inquiry.controller;

import com.senchola.inquiry.entity.CookieConsentRecord;
import com.senchola.inquiry.repository.CookieConsentRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/cookies")
public class CookieConsentController {

    private static final String CONSENT_COOKIE_NAME = "senchola_consent_id";

    private final CookieConsentRepository consentRepo;
    private final boolean cookieSecure;
    private final String cookieSameSite;
    private final String ipSalt;

    public CookieConsentController(
            CookieConsentRepository consentRepo,
            @Value("${app.cookie.secure:false}") boolean cookieSecure,
            @Value("${app.cookie.same-site:Lax}") String cookieSameSite,
            @Value("${app.cookie.ip-salt:senchola-cookie-consent-local-salt}") String ipSalt
    ) {
        this.consentRepo = consentRepo;
        this.cookieSecure = cookieSecure;
        this.cookieSameSite = cookieSameSite;
        this.ipSalt = ipSalt;
    }

    @PostMapping("/consent")
    public ResponseEntity<Map<String, Object>> saveConsent(
            @RequestBody ConsentPayload payload,
            @CookieValue(name = CONSENT_COOKIE_NAME, required = false) String existingConsentId,
            HttpServletRequest request
    ) {
        String consentId = (existingConsentId != null
                && existingConsentId.matches("^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}$"))
                ? existingConsentId
                : UUID.randomUUID().toString();

        CookieConsentRecord record = consentRepo.findByConsentId(consentId).orElseGet(CookieConsentRecord::new);
        record.setConsentId(consentId);
        record.setNecessary(true);
        record.setFunctional(payload.functional());
        record.setAnalytics(payload.analytics());
        record.setMarketing(payload.marketing());
        record.setIpHash(sha256(ipSalt + ":" + extractClientIp(request)));
        String ua = request.getHeader("User-Agent");
        record.setUserAgent(ua == null ? "" : ua.substring(0, Math.min(ua.length(), 300)));
        record.setConsentedAt(Instant.now());
        consentRepo.save(record);

        ResponseCookie cookie = ResponseCookie.from(CONSENT_COOKIE_NAME, consentId)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite)
                .path("/")
                .maxAge(Duration.ofDays(180))
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(Map.of(
                        "consentId", consentId,
                        "necessary", true,
                        "functional", record.isFunctional(),
                        "analytics", record.isAnalytics(),
                        "marketing", record.isMarketing(),
                        "consentedAt", record.getConsentedAt().toString()
                ));
    }

    @GetMapping("/consent")
    public ResponseEntity<Map<String, Object>> getConsent(
            @CookieValue(name = CONSENT_COOKIE_NAME, required = false) String existingConsentId
    ) {
        if (existingConsentId == null || existingConsentId.isBlank()) {
            return ResponseEntity.ok(Map.of(
                    "necessary", true,
                    "functional", false,
                    "analytics", false,
                    "marketing", false,
                    "persisted", false
            ));
        }
        return consentRepo.findByConsentId(existingConsentId)
                .<ResponseEntity<Map<String, Object>>>map(record -> ResponseEntity.ok(Map.of(
                        "consentId", record.getConsentId(),
                        "necessary", true,
                        "functional", record.isFunctional(),
                        "analytics", record.isAnalytics(),
                        "marketing", record.isMarketing(),
                        "consentedAt", record.getConsentedAt().toString(),
                        "persisted", true
                )))
                .orElseGet(() -> ResponseEntity.ok(Map.of(
                        "necessary", true,
                        "functional", false,
                        "analytics", false,
                        "marketing", false,
                        "persisted", false
                )));
    }

    private static String extractClientIp(HttpServletRequest request) {
        String remote = request.getRemoteAddr() == null ? "unknown" : request.getRemoteAddr();
        boolean trustedPeer = "127.0.0.1".equals(remote)
                || "::1".equals(remote)
                || remote.startsWith("10.")
                || remote.startsWith("192.168.")
                || remote.matches("^172\\.(1[6-9]|2\\d|3[01])\\..*");
        if (trustedPeer) {
            String forwarded = request.getHeader("X-Forwarded-For");
            if (forwarded != null && !forwarded.isBlank()) {
                String[] parts = forwarded.split(",");
                for (int i = parts.length - 1; i >= 0; i--) {
                    String c = parts[i].trim();
                    if (!c.isEmpty() && !c.equals("127.0.0.1") && !c.equals("::1")
                            && !c.startsWith("10.") && !c.startsWith("192.168.")) {
                        return c;
                    }
                }
                for (int i = parts.length - 1; i >= 0; i--) {
                    String c = parts[i].trim();
                    if (!c.isEmpty()) return c;
                }
            }
        }
        return remote;
    }

    private static String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            return "";
        }
    }

    public record ConsentPayload(
            boolean necessary,
            boolean functional,
            boolean analytics,
            boolean marketing
    ) {}
}
