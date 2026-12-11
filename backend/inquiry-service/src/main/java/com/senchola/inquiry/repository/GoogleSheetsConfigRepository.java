package com.senchola.inquiry.repository;

import com.senchola.inquiry.entity.GoogleSheetsConfig;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GoogleSheetsConfigRepository extends JpaRepository<GoogleSheetsConfig, Long> {
}
