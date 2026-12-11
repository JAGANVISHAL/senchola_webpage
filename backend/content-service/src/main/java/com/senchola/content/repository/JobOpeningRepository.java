package com.senchola.content.repository;

import com.senchola.content.entity.JobOpening;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface JobOpeningRepository extends JpaRepository<JobOpening, Long> {
    List<JobOpening> findByActiveTrueOrderByIdAsc();
    List<JobOpening> findAllByOrderByIdAsc();
    Optional<JobOpening> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
