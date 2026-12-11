package com.senchola.content.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "site_pages", indexes = {
        @Index(name = "idx_site_page_slug", columnList = "slug", unique = true),
        @Index(name = "idx_site_page_category", columnList = "category")
})
public class SitePage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long wpId;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(length = 320)
    private String seoTitle;

    @Column(length = 600)
    private String seoDescription;

    @Column(length = 500)
    private String featuredImage;

    @Lob
    private String mediaUrlsJson;

    @Lob
    private String blocksJson;

    @Column(nullable = false)
    private boolean published = true;

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getWpId() { return wpId; }
    public void setWpId(Long wpId) { this.wpId = wpId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSeoTitle() { return seoTitle; }
    public void setSeoTitle(String seoTitle) { this.seoTitle = seoTitle; }

    public String getSeoDescription() { return seoDescription; }
    public void setSeoDescription(String seoDescription) { this.seoDescription = seoDescription; }

    public String getFeaturedImage() { return featuredImage; }
    public void setFeaturedImage(String featuredImage) { this.featuredImage = featuredImage; }

    public String getMediaUrlsJson() { return mediaUrlsJson; }
    public void setMediaUrlsJson(String mediaUrlsJson) { this.mediaUrlsJson = mediaUrlsJson; }

    public String getBlocksJson() { return blocksJson; }
    public void setBlocksJson(String blocksJson) { this.blocksJson = blocksJson; }

    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
