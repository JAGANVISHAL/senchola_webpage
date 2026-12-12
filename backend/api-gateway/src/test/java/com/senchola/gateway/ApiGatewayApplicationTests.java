package com.senchola.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.reactive.AutoConfigureWebTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.reactive.server.WebTestClient;

import java.net.URI;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureWebTestClient
@TestPropertySource(properties = {
        "eureka.client.enabled=false"
})
class ApiGatewayApplicationTests {

    @Autowired
    private WebTestClient webTestClient;

    @org.springframework.boot.test.web.server.LocalServerPort
    private int port;

    @Test
    void attachesSecurityHeadersAndBlocksAbuseProbes() {
        webTestClient.get()
                .uri("/")
                .exchange()
                .expectStatus().isOk()
                .expectHeader().exists("Content-Security-Policy")
                .expectHeader().doesNotExist("X-Gateway-LoadBalancer")
                .expectBody(String.class)
                .value(body -> org.assertj.core.api.Assertions.assertThat(body)
                        .contains("Senchola API Gateway")
                        .doesNotContain("/jsp/login")
                        .doesNotContain("/actuator/health"));

        webTestClient.get()
                .uri("/actuator/health")
                .exchange()
                .expectStatus().isOk()
                .expectHeader().valueEquals("X-Content-Type-Options", "nosniff")
                .expectHeader().valueEquals("X-Frame-Options", "SAMEORIGIN")
                .expectHeader().valueEquals("Referrer-Policy", "strict-origin-when-cross-origin");

        webTestClient.get()
                .uri("/actuator/info")
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.get()
                .uri("/api/content/admin/jobs")
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.get()
                .uri("/api/inquiries/admin/summary")
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.post()
                .uri("/api/content/jobs")
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.get()
                .uri("/application.yml")
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.get()
                .uri("/.env")
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.get()
                .uri(URI.create("/api/content/%2e%2e/etc/passwd"))
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.get()
                .uri("/api/content/%2e%2e/etc/passwd")
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.method(HttpMethod.TRACE)
                .uri("/actuator/health")
                .exchange()
                .expectStatus().isEqualTo(405);

        webTestClient.post()
                .uri("http://127.0.0.1:" + port + "/jsp/login")
                .header("Origin", "http://127.0.0.1:4173")
                .exchange()
                .expectStatus().value(code -> org.assertj.core.api.Assertions.assertThat(code).isNotEqualTo(403));

        webTestClient.post()
                .uri("/jsp/login")
                .header("Host", "api-gateway-production-c17924b2.up.railway.app")
                .header("Origin", "https://api-gateway-production-c17924b2.up.railway.app")
                .header("X-Forwarded-Proto", "https")
                .exchange()
                .expectHeader().exists("Strict-Transport-Security")
                .expectStatus().value(code -> org.assertj.core.api.Assertions.assertThat(code).isNotEqualTo(403));

        webTestClient.options()
                .uri("http://127.0.0.1:" + port + "/api/inquiries/job-applications")
                .header("Origin", "https://jaganvishal.github.io")
                .header("Access-Control-Request-Method", "POST")
                .exchange()
                .expectStatus().isOk()
                .expectHeader().valueEquals("Access-Control-Allow-Origin", "https://jaganvishal.github.io");
    }

    @Test
    void rateLimitsExcessiveAuthRequestsPerIp() {
        for (int i = 0; i < 15; i++) {
            webTestClient.post()
                    .uri("/jsp/login")
                    .header("X-Forwarded-For", "198.51.100.42")
                    .exchange();
        }
        webTestClient.post()
                .uri("/jsp/login")
                .header("X-Forwarded-For", "198.51.100.42")
                .exchange()
                .expectStatus().isEqualTo(429)
                .expectHeader().valueEquals("Retry-After", "60");

        webTestClient.post()
                .uri("/jsp/login")
                .header("X-Forwarded-For", "203.0.113.99, 198.51.100.42")
                .exchange()
                .expectStatus().isEqualTo(429)
                .expectHeader().valueEquals("Retry-After", "60");
    }
}
