package com.senchola.gateway;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.context.annotation.Bean;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.RouterFunctions;
import org.springframework.web.reactive.function.server.ServerResponse;
import org.springframework.web.server.WebFilter;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Pattern;

@SpringBootApplication
@EnableDiscoveryClient
public class ApiGatewayApplication {

    private static final long RATE_WINDOW_MS = 60_000L;
    private static final int MAX_BUCKET_KEYS = 20_000;
    private static final int MAX_CONCURRENT_REQUESTS = 2500;
    private static final Pattern BLOCKED_PROBE_PATTERN = Pattern.compile(
            "(^|/)(\\.env|\\.git|\\.htaccess|wp-admin|wp-login|xmlrpc\\.php|phpmyadmin|actuator/(env|beans|heapdump|threaddump|mappings))(/|$)"
            + "|\\.(php|asp|aspx|cgi|sh|bat|cmd|ps1|pl|dll|exe|sql)$",
            Pattern.CASE_INSENSITIVE
    );

    private static final String JSP_CSP =
            "default-src 'self'; "
            + "script-src 'self' 'unsafe-inline'; "
            + "style-src 'self' 'unsafe-inline'; "
            + "img-src 'self' data: blob:; "
            + "frame-src 'self' blob:; "
            + "object-src 'self' blob:; "
            + "frame-ancestors 'self'; "
            + "base-uri 'self'; "
            + "form-action 'self'";

    private final ConcurrentHashMap<String, RateWindow> rateBuckets = new ConcurrentHashMap<>();
    private final AtomicInteger activeRequests = new AtomicInteger(0);

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }

    @Bean
    public RouterFunction<ServerResponse> gatewayLandingRoute(
            @Value("${app.frontend-url:https://jaganvishal.github.io/senchola_webpage/}") String frontendUrl
    ) {
        String safeFrontendUrl = frontendUrl.replace("\"", "&quot;").replace("<", "&lt;").replace(">", "&gt;");
        String html = """
                <!doctype html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <title>Senchola API Gateway & Admin Portal</title>
                  <style>
                    body { margin:0; font-family:'Segoe UI',system-ui,sans-serif; background:#071928; color:#e2e8f0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }
                    .card { max-width:520px; width:100%%; background:#0d2336; border:1px solid rgba(94,234,212,.25); border-radius:16px; padding:32px; box-shadow:0 24px 54px rgba(0,0,0,.45); }
                    h1 { margin:0 0 8px; font-size:1.35rem; color:#5eead4; }
                    p { margin:0 0 22px; color:#cbd5e1; line-height:1.55; }
                    .actions { display:flex; flex-wrap:wrap; gap:12px; }
                    a { text-decoration:none; padding:10px 18px; border-radius:999px; font-weight:600; font-size:.92rem; }
                    .primary { background:#0b8f77; color:#fff; }
                    .secondary { background:rgba(255,255,255,.08); color:#e2e8f0; border:1px solid rgba(148,163,184,.35); }
                  </style>
                </head>
                <body>
                  <div class="card">
                    <h1>Senchola API Gateway</h1>
                    <p>Backend microservices gateway is online. Open the Senchola website or sign in to the Admin Portal below.</p>
                    <div class="actions">
                      <a class="primary" href="%s">Open Senchola Website</a>
                      <a class="secondary" href="/jsp/login">Open Admin Portal (JSP)</a>
                      <a class="secondary" href="/actuator/health">Health Status</a>
                    </div>
                  </div>
                </body>
                </html>
                """.formatted(safeFrontendUrl);
        return RouterFunctions.route()
                .GET("/", request -> ServerResponse.ok().contentType(MediaType.TEXT_HTML).bodyValue(html))
                .build();
    }

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public WebFilter securityFirewallAndHeadersWebFilter() {
        return (exchange, chain) -> {
            ServerHttpRequest req = exchange.getRequest();
            ServerHttpResponse res = exchange.getResponse();
            String path = req.getPath().pathWithinApplication().value();

            res.beforeCommit(() -> {
                HttpHeaders headers = res.getHeaders();
                headers.set("X-Content-Type-Options", "nosniff");
                headers.set("X-Frame-Options", "SAMEORIGIN");
                headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
                headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
                headers.set("X-Permitted-Cross-Domain-Policies", "none");
                headers.set("X-DNS-Prefetch-Control", "off");
                headers.set("X-Gateway-LoadBalancer", "Spring-Cloud-LoadBalancer");
                if (path.startsWith("/jsp")) {
                    headers.set("Cross-Origin-Opener-Policy", "same-origin");
                    headers.set("Cross-Origin-Resource-Policy", "same-origin");
                    headers.set("Content-Security-Policy", JSP_CSP);
                } else {
                    headers.set("Cross-Origin-Resource-Policy", "cross-origin");
                }
                return Mono.empty();
            });

            HttpMethod method = req.getMethod();
            String methodName = method != null ? method.name() : "";
            if ("TRACE".equalsIgnoreCase(methodName) || "TRACK".equalsIgnoreCase(methodName)) {
                res.setStatusCode(HttpStatus.METHOD_NOT_ALLOWED);
                return res.setComplete();
            }

            String rawPath = req.getURI().getRawPath();
            String rawQuery = req.getURI().getRawQuery();
            int totalLen = (rawPath != null ? rawPath.length() : 0) + (rawQuery != null ? rawQuery.length() : 0);
            if (totalLen > 2048
                    || containsUnsafeSequences(rawPath)
                    || containsUnsafeSequences(path)
                    || containsMaliciousPayload(rawQuery)
                    || containsHeaderInjection(req.getHeaders())) {
                res.setStatusCode(HttpStatus.FORBIDDEN);
                return res.setComplete();
            }

            if (BLOCKED_PROBE_PATTERN.matcher(path).find()) {
                res.setStatusCode(HttpStatus.FORBIDDEN);
                return res.setComplete();
            }

            String clientIp = resolveClientIp(req);
            if (HttpMethod.POST.equals(method) && (path.equals("/jsp/login") || path.startsWith("/jsp/forgot-password"))) {
                if (!allowRequest("auth:" + clientIp, 15)) {
                    return rejectTooManyRequests(res);
                }
            } else if (HttpMethod.POST.equals(method) && path.startsWith("/api/inquiries/")) {
                if (!allowRequest("form:" + clientIp, 25)) {
                    return rejectTooManyRequests(res);
                }
            } else if (!allowRequest("api:" + clientIp, 800)) {
                return rejectTooManyRequests(res);
            }

            if (activeRequests.incrementAndGet() > MAX_CONCURRENT_REQUESTS) {
                activeRequests.decrementAndGet();
                res.setStatusCode(HttpStatus.SERVICE_UNAVAILABLE);
                res.getHeaders().set("Retry-After", "5");
                return res.setComplete();
            }

            return chain.filter(exchange).doFinally(sig -> activeRequests.decrementAndGet());
        };
    }

    private static boolean containsMaliciousPayload(String rawValue) {
        if (rawValue == null || rawValue.isEmpty()) return false;
        String lower = rawValue.toLowerCase(Locale.ENGLISH);
        return lower.contains("%00")
                || lower.contains("${jndi:")
                || lower.contains("${ldap:")
                || lower.contains("${rmi:")
                || lower.contains("%24%7bjndi:")
                || lower.contains("<script")
                || lower.contains("%3cscript")
                || lower.contains("javascript:")
                || lower.contains("vbscript:")
                || lower.contains("data:text/html")
                || lower.contains("union%20select")
                || lower.contains("union+select");
    }

    private static boolean containsHeaderInjection(HttpHeaders headers) {
        for (String name : new String[]{"User-Agent", "Referer", "X-Forwarded-For"}) {
            String v = headers.getFirst(name);
            if (v != null && (v.contains("${jndi:") || v.contains("${ldap:") || v.contains("${rmi:"))) {
                return true;
            }
        }
        return false;
    }

    private static Mono<Void> rejectTooManyRequests(ServerHttpResponse response) {
        response.setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
        response.getHeaders().set("Retry-After", "60");
        return response.setComplete();
    }

    private boolean allowRequest(String key, int limit) {
        long now = System.currentTimeMillis();
        if (rateBuckets.size() >= MAX_BUCKET_KEYS) {
            rateBuckets.entrySet().removeIf(e -> now - e.getValue().windowStart >= RATE_WINDOW_MS);
            if (rateBuckets.size() >= MAX_BUCKET_KEYS) {
                rateBuckets.clear();
            }
        }
        RateWindow window = rateBuckets.compute(key, (k, existing) -> {
            if (existing == null || now - existing.windowStart >= RATE_WINDOW_MS) {
                return new RateWindow(now);
            }
            return existing;
        });
        return window.count.incrementAndGet() <= limit;
    }

    private static boolean containsUnsafeSequences(String rawPath) {
        if (rawPath == null) return false;
        String lower = rawPath.toLowerCase(Locale.ENGLISH);
        return lower.contains("..")
                || lower.contains("%2e%2e")
                || lower.contains("%252e")
                || lower.contains("%00")
                || lower.contains("\\")
                || lower.contains("%5c")
                || lower.contains("%255c");
    }

    private static String resolveClientIp(ServerHttpRequest req) {
        String forwarded = req.getHeaders().getFirst("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            int comma = forwarded.indexOf(',');
            return (comma >= 0 ? forwarded.substring(0, comma) : forwarded).trim();
        }
        InetSocketAddress remote = req.getRemoteAddress();
        if (remote != null && remote.getAddress() != null) {
            return remote.getAddress().getHostAddress();
        }
        return "unknown";
    }

    private static final class RateWindow {
        final long windowStart;
        final AtomicInteger count = new AtomicInteger(0);

        RateWindow(long windowStart) {
            this.windowStart = windowStart;
        }
    }
}
