package com.senchola.content.controller;

import com.senchola.content.service.ContentReadCacheService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.concurrent.TimeUnit;

@RestController
public class SeoController {

    private static final CacheControl SEO_CACHE = CacheControl.maxAge(300, TimeUnit.SECONDS).cachePublic();

    private final ContentReadCacheService cacheService;
    private final String baseUrl;

    public SeoController(
            ContentReadCacheService cacheService,
            @Value("${app.seo.base-url:https://senchola.com}") String baseUrl
    ) {
        this.cacheService = cacheService;
        this.baseUrl = baseUrl.replaceAll("/+$", "");
    }

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> sitemapXml() {
        return ResponseEntity.ok()
                .cacheControl(SEO_CACHE)
                .body(cacheService.getSitemapXml(baseUrl));
    }

    @GetMapping(value = "/robots.txt", produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<String> robotsTxt() {
        String robots = "User-agent: *\n"
                + "Allow: /\n"
                + "Disallow: /jsp/\n"
                + "Disallow: /api/\n"
                + "Disallow: /actuator/\n"
                + "Sitemap: " + baseUrl + "/sitemap.xml\n";
        return ResponseEntity.ok()
                .cacheControl(SEO_CACHE)
                .body(robots);
    }
}
