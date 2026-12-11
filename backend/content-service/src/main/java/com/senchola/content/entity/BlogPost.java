package com.senchola.content.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "blog_posts", indexes = {
        @Index(name = "idx_blog_slug", columnList = "slug", unique = true)
})
public class BlogPost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long wpId;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Column(nullable = false, length = 40)
    private String kind;

    @Column(length = 40)
    private String publishedDate;

    @Lob
    private String excerpt;

    @Column(length = 320)
    private String seoTitle;

    @Column(length = 600)
    private String seoDescription;

    @Column(length = 500)
    private String featuredImage;

    @Lob
    private String content;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getWpId() { return wpId; }
    public void setWpId(Long wpId) { this.wpId = wpId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getKind() { return kind; }
    public void setKind(String kind) { this.kind = kind; }

    public String getPublishedDate() { return publishedDate; }
    public void setPublishedDate(String publishedDate) { this.publishedDate = publishedDate; }

    public String getExcerpt() { return excerpt; }
    public void setExcerpt(String excerpt) { this.excerpt = excerpt; }

    public String getSeoTitle() { return seoTitle; }
    public void setSeoTitle(String seoTitle) { this.seoTitle = seoTitle; }

    public String getSeoDescription() { return seoDescription; }
    public void setSeoDescription(String seoDescription) { this.seoDescription = seoDescription; }

    public String getFeaturedImage() { return featuredImage; }
    public void setFeaturedImage(String featuredImage) { this.featuredImage = featuredImage; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
