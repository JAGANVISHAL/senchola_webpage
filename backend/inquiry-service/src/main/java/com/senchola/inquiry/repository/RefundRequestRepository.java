package com.senchola.inquiry.repository;

import com.senchola.inquiry.entity.RefundRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RefundRequestRepository extends JpaRepository<RefundRequest, Long> {
    Optional<RefundRequest> findByTicketId(String ticketId);
    List<RefundRequest> findAllByOrderByCreatedAtDesc();
}
