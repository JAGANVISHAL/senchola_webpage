package com.senchola.inquiry.repository;

import com.senchola.inquiry.entity.ConsultationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConsultationRequestRepository extends JpaRepository<ConsultationRequest, Long> {
    List<ConsultationRequest> findAllByOrderByCreatedAtDesc();
}
