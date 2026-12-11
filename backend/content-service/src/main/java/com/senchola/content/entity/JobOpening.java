package com.senchola.content.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "job_openings", indexes = {
        @Index(name = "idx_job_slug", columnList = "slug", unique = true)
})
public class JobOpening {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long wpId;

    @Column(nullable = false, length = 220)
    private String title;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Column(length = 40)
    private String publishedDate;

    @Column(nullable = false, length = 80)
    private String department;

    @Column(nullable = false, length = 160)
    private String location;

    @Column(nullable = false, length = 60)
    private String employmentType;

    @Lob
    private String description;

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getWpId() { return wpId; }
    public void setWpId(Long wpId) { this.wpId = wpId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getPublishedDate() { return publishedDate; }
    public void setPublishedDate(String publishedDate) { this.publishedDate = publishedDate; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getEmploymentType() { return employmentType; }
    public void setEmploymentType(String employmentType) { this.employmentType = employmentType; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
