package com.senchola.content.seed;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.senchola.content.entity.BlogPost;
import com.senchola.content.entity.JobOpening;
import com.senchola.content.entity.SitePage;
import com.senchola.content.repository.BlogPostRepository;
import com.senchola.content.repository.JobOpeningRepository;
import com.senchola.content.repository.SitePageRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Component
public class ContentDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(ContentDataSeeder.class);

    private final SitePageRepository pageRepo;
    private final BlogPostRepository blogRepo;
    private final JobOpeningRepository jobRepo;
    private final ObjectMapper objectMapper;

    public ContentDataSeeder(
            SitePageRepository pageRepo,
            BlogPostRepository blogRepo,
            JobOpeningRepository jobRepo,
            ObjectMapper objectMapper
    ) {
        this.pageRepo = pageRepo;
        this.blogRepo = blogRepo;
        this.jobRepo = jobRepo;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        ClassPathResource resource = new ClassPathResource("data/seed-data.json");
        if (!resource.exists()) {
            log.warn("No seed-data.json found on classpath; skipping content seeding.");
            return;
        }

        try (InputStream is = resource.getInputStream()) {
            JsonNode root = objectMapper.readTree(is);

            if (root.has("pages")) {
                if (pageRepo.count() == 0) {
                    List<SitePage> pages = new ArrayList<>();
                    for (JsonNode node : root.get("pages")) {
                        String slug = node.path("slug").asText("");
                        if (slug.isBlank() || pageRepo.existsBySlug(slug)) continue;
                        SitePage p = new SitePage();
                        p.setWpId(node.path("id").asLong(0));
                        p.setTitle(truncate(node.path("title").asText(""), 300));
                        p.setSlug(truncate(slug, 220));
                        p.setCategory(truncate(node.path("category").asText("services"), 60));
                        p.setSeoTitle(truncate(node.path("seoTitle").asText(""), 320));
                        p.setSeoDescription(truncate(node.path("seoDescription").asText(""), 600));
                        p.setFeaturedImage(truncate(node.path("featuredImage").asText(""), 500));
                        p.setMediaUrlsJson(objectMapper.writeValueAsString(node.path("mediaUrls")));
                        p.setBlocksJson(objectMapper.writeValueAsString(node.path("blocks")));
                        p.setPublished(true);
                        p.setUpdatedAt(Instant.now());
                        pages.add(p);
                    }
                    pageRepo.saveAll(pages);
                    log.info("Seeded {} WordPress-migrated site pages into Hibernate.", pages.size());
                } else {
                    int refreshed = 0;
                    for (JsonNode node : root.get("pages")) {
                        String slug = node.path("slug").asText("");
                        if (slug.isBlank()) continue;
                        SitePage existing = pageRepo.findBySlug(slug).orElse(null);
                        if (existing != null && hasLegacyScrapedBoilerplate(slug, existing.getBlocksJson(), existing.getMediaUrlsJson())) {
                            existing.setBlocksJson(objectMapper.writeValueAsString(node.path("blocks")));
                            existing.setMediaUrlsJson(objectMapper.writeValueAsString(node.path("mediaUrls")));
                            existing.setUpdatedAt(Instant.now());
                            pageRepo.save(existing);
                            refreshed++;
                        }
                    }
                    if (refreshed > 0) {
                        log.info("Refreshed {} site pages with cleaned branch content.", refreshed);
                    }
                }
            }

            if (blogRepo.count() == 0 && root.has("blogs")) {
                List<BlogPost> blogs = new ArrayList<>();
                for (JsonNode node : root.get("blogs")) {
                    String slug = node.path("slug").asText("");
                    if (slug.isBlank()) continue;
                    BlogPost b = new BlogPost();
                    b.setWpId(node.path("id").asLong(0));
                    b.setTitle(truncate(node.path("title").asText(""), 300));
                    b.setSlug(truncate(slug, 220));
                    b.setKind(truncate(node.path("kind").asText("Blog"), 40));
                    b.setPublishedDate(truncate(node.path("date").asText(""), 40));
                    b.setExcerpt(node.path("excerpt").asText(""));
                    b.setSeoTitle(truncate(node.path("seoTitle").asText(""), 320));
                    b.setSeoDescription(truncate(node.path("seoDescription").asText(""), 600));
                    b.setFeaturedImage(truncate(node.path("featuredImage").asText(""), 500));
                    b.setContent(node.path("content").asText(""));
                    blogs.add(b);
                }
                blogRepo.saveAll(blogs);
                log.info("Seeded {} blog posts & case studies into Hibernate.", blogs.size());
            }

            if (jobRepo.count() == 0 && root.has("jobs")) {
                List<JobOpening> jobs = new ArrayList<>();
                for (JsonNode node : root.get("jobs")) {
                    String slug = node.path("slug").asText("");
                    if (slug.isBlank()) continue;
                    JobOpening j = new JobOpening();
                    j.setWpId(node.path("id").asLong(0));
                    j.setTitle(truncate(node.path("title").asText(""), 220));
                    j.setSlug(truncate(slug, 220));
                    j.setPublishedDate(truncate(node.path("date").asText(""), 40));
                    j.setDepartment(truncate(node.path("department").asText("Engineering"), 80));
                    j.setLocation(truncate(node.path("location").asText("Bangalore / Remote (India)"), 160));
                    j.setEmploymentType(truncate(node.path("employmentType").asText("Full-Time"), 60));
                    j.setDescription(node.path("description").asText(""));
                    j.setActive(true);
                    jobs.add(j);
                }
                jobRepo.saveAll(jobs);
                log.info("Seeded {} job openings into Hibernate.", jobs.size());
            }
        }
    }

    private static boolean hasLegacyScrapedBoilerplate(String slug, String blocksJson, String mediaUrlsJson) {
        if (mediaUrlsJson != null && mediaUrlsJson.contains("award-logo")) {
            return true;
        }
        if (blocksJson == null || blocksJson.isBlank()) {
            return false;
        }
        String[] markers = {
                "[contact-form-7",
                "RELATED SERVICES",
                "Awards & Certifications",
                "Trusted by startups and ",
                "India's Top 1% Software Talent",
                "Trusted by Startups to Fortune 500",
                "Choose From Our Hiring Models",
                "Choose From A Variety Of Hiring Models",
                "Choose From Our .NET Hiring Models",
                "We offer different hiring models",
                "We Are India",
                "WE ARE INDIA",
                "We are India",
                "Why Choose Senchola Technology",
                "ValueCoders",
                "Valuecoders",
                "\\nFAQs",
                "\\nFAQ\\n",
                "FAQs Related To",
                "FAQs On ",
                "Frequently Asked Questions",
                "\\nQ. ",
                "Case Study\\n",
                "\\nBlog\\n",
                "What Our Clients Have to Say",
                "Build Infrastructuret",
                "DevOpes",
                "Google Clode",
                "WordPress Wonders",
                "We Are A Leading",
                "Your Premier Custom",
                "Your Trusted Partner for Award-Winning",
                "What Sets ",
                "We Have Worked With ",
                "Got a Project in Mind? Tell Us More",
                "Let's Discuss Your Project"
        };
        for (String marker : markers) {
            if (blocksJson.contains(marker)) {
                return true;
            }
        }
        if ("react-native".equals(slug) && blocksJson.contains("Our Angular Development Expertise")) return true;
        if ("data-engineering".equals(slug) && blocksJson.contains("WordPress Development")) return true;
        if ("strapi".equals(slug) && blocksJson.contains("Flutter App Development")) return true;
        if ("woocommerce-2".equals(slug) && blocksJson.contains("WordPress Development Services")) return true;
        if ("application-development".equals(slug) && blocksJson.contains("Software Product Development Services")) return true;
        return false;
    }

    private static String truncate(String s, int maxLen) {
        if (s == null) return "";
        return s.length() <= maxLen ? s : s.substring(0, maxLen);
    }
}
