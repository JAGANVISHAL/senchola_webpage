package com.senchola.content;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "eureka.client.enabled=false",
        "spring.datasource.url=jdbc:h2:mem:contenttest;DB_CLOSE_DELAY=-1"
})
class ContentServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void seedsAllWordPressContentAndServesApi() throws Exception {
        mockMvc.perform(get("/api/content/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pages", greaterThanOrEqualTo(150)))
                .andExpect(jsonPath("$.blogs", is(6)))
                .andExpect(jsonPath("$.jobs", is(7)));

        mockMvc.perform(get("/api/content/pages/crm"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug", is("crm")))
                .andExpect(jsonPath("$.blocks", is(not(empty()))));

        for (String slug : new String[]{
                "software-product-development",
                "application-development",
                "24x7-managed-service",
                "software-development-services",
                "crm",
                "java",
                "ecommerce",
                "data-engineering",
                "react-native",
                "woocommerce-2"
        }) {
            mockMvc.perform(get("/api/content/pages/" + slug))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.slug", is(slug)))
                    .andExpect(jsonPath("$.blocks[0].text", not(startsWith("Home"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("[contact-form-7"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("RELATED SERVICES"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("Book Free Consultation"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("Awards & Certifications"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("Frequently Asked Questions"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("FAQs"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("India's Top 1% Software Talent"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("Choose From Our Hiring Models"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("We Are India"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("Why Choose Senchola Technology"))))
                    .andExpect(jsonPath("$.blocks[0].text", not(containsString("ValueCoders"))))
                    .andExpect(jsonPath("$.mediaUrls", not(hasItem(containsString("award-logo")))));
        }

        mockMvc.perform(get("/api/content/pages/data-engineering"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.blocks[0].text", not(containsString("WordPress Development"))));

        mockMvc.perform(get("/api/content/pages/react-native"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.blocks[0].text", not(containsString("Our Angular Development Expertise"))));
    }

    @Test
    void generatesDynamicXmlSitemapAndRobotsTxt() throws Exception {
        mockMvc.perform(get("/sitemap.xml"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_XML))
                .andExpect(content().string(containsString("<urlset")))
                .andExpect(content().string(containsString("/page/crm")))
                .andExpect(content().string(containsString("/refund-policy")));

        mockMvc.perform(get("/robots.txt"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Sitemap:")));
    }

    @Test
    void protectsWriteEndpointsBehindAdminAuth() throws Exception {
        mockMvc.perform(post("/api/content/pages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Test\",\"slug\":\"test-page\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/content/admin/jobs"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/content/jobs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Dev\",\"department\":\"Engineering\",\"location\":\"Bangalore\",\"employmentType\":\"Full Time\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void supportsAdminJobOpeningCrudLifecycle() throws Exception {
        MvcResult createdResult = mockMvc.perform(post("/api/content/jobs")
                        .with(httpBasic("senchola-internal", "senchola-internal-dev"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Spring Cloud Architect",
                                  "department": "Engineering",
                                  "location": "Bangalore / Hybrid",
                                  "employmentType": "Full Time",
                                  "description": "Design resilient Java microservices.",
                                  "active": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title", is("Spring Cloud Architect")))
                .andExpect(jsonPath("$.active", is(true)))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createdResult.getResponse().getContentAsString());
        long jobId = createdJson.get("id").asLong();

        mockMvc.perform(get("/api/content/jobs"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", containsString("no-store")))
                .andExpect(jsonPath("$[*].title", hasItem("Spring Cloud Architect")));

        mockMvc.perform(put("/api/content/jobs/" + jobId)
                        .with(httpBasic("senchola-internal", "senchola-internal-dev"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Principal Spring Architect",
                                  "department": "Architecture",
                                  "location": "Chennai / Remote",
                                  "employmentType": "Full Time",
                                  "description": "Updated job description.",
                                  "active": false
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title", is("Principal Spring Architect")))
                .andExpect(jsonPath("$.active", is(false)));

        mockMvc.perform(get("/api/content/jobs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", not(hasItem("Principal Spring Architect"))));

        mockMvc.perform(get("/api/content/admin/jobs")
                        .with(httpBasic("senchola-internal", "senchola-internal-dev")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", hasItem("Principal Spring Architect")));

        mockMvc.perform(delete("/api/content/jobs/" + jobId)
                        .with(httpBasic("senchola-internal", "senchola-internal-dev")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted", is(true)));
    }
}
