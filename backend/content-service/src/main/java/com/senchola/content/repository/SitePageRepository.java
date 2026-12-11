package com.senchola.content.repository;

import com.senchola.content.entity.SitePage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SitePageRepository extends JpaRepository<SitePage, Long> {
    Optional<SitePage> findBySlug(String slug);
    List<SitePage> findByCategoryAndPublishedTrueOrderByTitleAsc(String category);
    List<SitePage> findByPublishedTrueOrderByTitleAsc();
    boolean existsBySlug(String slug);
}
