package com.senchola.inquiry.repository;

import com.senchola.inquiry.entity.CookieConsentRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CookieConsentRepository extends JpaRepository<CookieConsentRecord, Long> {
    Optional<CookieConsentRecord> findByConsentId(String consentId);
    List<CookieConsentRecord> findAllByOrderByConsentedAtDesc();
}
