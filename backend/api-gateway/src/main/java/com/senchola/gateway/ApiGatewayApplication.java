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
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.RouterFunctions;
import org.springframework.web.reactive.function.server.ServerResponse;
import org.springframework.web.server.WebFilter;
import reactor.core.publisher.Mono;

import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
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
            "(^|/)(\\.env|\\.git|\\.htaccess|wp-admin|wp-login|xmlrpc\\.php|phpmyadmin|swagger-ui|v3/api-docs|actuator(/.*)?)(/|$)"
            + "|\\.(php|asp|aspx|cgi|sh|bat|cmd|ps1|pl|dll|exe|sql|bak|swp|yml|yaml|properties|tar|gz|zip)$",
            Pattern.CASE_INSENSITIVE
    );
    private static final Pattern ALLOWED_HEALTH_PATH = Pattern.compile("^/actuator/health/?$");

    private static final String LANDING_CSP =
            "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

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
    public CorsWebFilter apiCorsWebFilter(
            @Value("${CORS_ALLOWED_ORIGIN:https://jaganvishal.github.io}") String corsAllowedOrigin,
            @Value("${RAILWAY_PUBLIC_DOMAIN:localhost}") String railwayPublicDomain,
            @Value("${CORS_ALLOW_LOCALHOST:true}") boolean allowLocalhost
    ) {
        CorsConfiguration config = new CorsConfiguration();
        List<String> origins = new ArrayList<>();
        if (allowLocalhost) {
            origins.add("http://localhost:*");
            origins.add("http://127.0.0.1:*");
            origins.add("http://[::1]:*");
        }
        origins.add("https://jaganvishal.github.io");
        if (corsAllowedOrigin != null && !corsAllowedOrigin.isBlank()) {
            origins.add(corsAllowedOrigin.trim());
        }
        if (railwayPublicDomain != null && !railwayPublicDomain.isBlank() && !"localhost".equalsIgnoreCase(railwayPublicDomain)) {
            origins.add("https://" + railwayPublicDomain.trim());
        }
        origins.add("https://senchola.com");
        origins.add("https://*.senchola.com");
        config.setAllowedOriginPatterns(origins);
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(Arrays.asList(
                "Content-Type", "Accept", "Authorization", "Origin", "X-Requested-With", "X-CSRF-TOKEN"
        ));
        config.setExposedHeaders(Arrays.asList("Retry-After"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return new CorsWebFilter(source);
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
                  <title>Senchola API Gateway</title>
                  <style>
                    body { margin:0; font-family:'Segoe UI',system-ui,sans-serif; background:#071928; color:#e2e8f0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }
                    .card { max-width:520px; width:100%%; background:#0d2336; border:1px solid rgba(94,234,212,.25); border-radius:16px; padding:32px; box-shadow:0 24px 54px rgba(0,0,0,.45); }
                    h1 { margin:0 0 8px; font-size:1.35rem; color:#5eead4; }
                    p { margin:0 0 22px; color:#cbd5e1; line-height:1.55; }
                    .actions { display:flex; flex-wrap:wrap; gap:12px; }
                    a { text-decoration:none; padding:10px 18px; border-radius:999px; font-weight:600; font-size:.92rem; }
                    .primary { background:#0b8f77; color:#fff; }
                  </style>
                </head>
                <body>
                  <div class="card">
                    <h1>Senchola API Gateway</h1>
                    <p>Public API services are online. Visit the official Senchola Technology Solutions website below.</p>
                    <div class="actions">
                      <a class="primary" href="%s">Open Senchola Website</a>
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
                headers.remove("X-Powered-By");
                headers.remove("Server");
                String forwardedProto = req.getHeaders().getFirst("X-Forwarded-Proto");
                if ("https".equalsIgnoreCase(req.getURI().getScheme())
                        || "https".equalsIgnoreCase(forwardedProto)) {
                    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
                }
                if (path.startsWith("/jsp")) {
                    headers.set("Cross-Origin-Opener-Policy", "same-origin");
                    headers.set("Cross-Origin-Resource-Policy", "same-origin");
                    headers.set("Content-Security-Policy", JSP_CSP);
                } else {
                    if ("/".equals(path)) {
                        headers.set("Content-Security-Policy", LANDING_CSP);
                        headers.set("Cross-Origin-Opener-Policy", "same-origin");
                    }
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

            if (!ALLOWED_HEALTH_PATH.matcher(path).matches() && BLOCKED_PROBE_PATTERN.matcher(path).find()) {
                res.setStatusCode(HttpStatus.FORBIDDEN);
                return res.setComplete();
            }

            if (path.startsWith("/api/content/admin")
                    || path.startsWith("/api/inquiries/admin")
                    || (path.startsWith("/api/content")
                        && !HttpMethod.GET.equals(method)
                        && !HttpMethod.HEAD.equals(method)
                        && !HttpMethod.OPTIONS.equals(method))) {
                res.setStatusCode(HttpStatus.FORBIDDEN);
                return res.setComplete();
            }

            String clientIp = resolveClientIp(req);
            if (HttpMethod.POST.equals(method) && path.startsWith("/jsp/forgot-password")) {
                if (!allowRequest("otp:" + clientIp, 5)) {
                    return rejectTooManyRequests(res);
                }
            } else if (HttpMethod.POST.equals(method) && "/jsp/login".equals(path)) {
                if (!allowRequest("auth:" + clientIp, 15)) {
                    return rejectTooManyRequests(res);
                }
            } else if (HttpMethod.POST.equals(method) && path.startsWith("/api/cookies/")) {
                if (!allowRequest("cookie:" + clientIp, 20)) {
                    return rejectTooManyRequests(res);
                }
            } else if (HttpMethod.GET.equals(method) && path.startsWith("/api/inquiries/refund-requests/")) {
                if (!allowRequest("refund:" + clientIp, 30)) {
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
        InetSocketAddress remote = req.getRemoteAddress();
        String remoteHost = (remote != null && remote.getAddress() != null)
                ? remote.getAddress().getHostAddress()
                : "unknown";
        boolean trustedPeer = remote != null && remote.getAddress() != null
                && isPrivateOrLoopback(remote.getAddress());

        if (trustedPeer) {
            String forwarded = req.getHeaders().getFirst("X-Forwarded-For");
            if (forwarded != null && !forwarded.isBlank()) {
                String[] parts = forwarded.split(",");
                for (int i = parts.length - 1; i >= 0; i--) {
                    String candidate = parts[i].trim();
                    if (!candidate.isEmpty() && !isPrivateOrLoopbackString(candidate)) {
                        return candidate;
                    }
                }
                for (int i = parts.length - 1; i >= 0; i--) {
                    String candidate = parts[i].trim();
                    if (!candidate.isEmpty()) {
                        return candidate;
                    }
                }
            }
            String realIp = req.getHeaders().getFirst("X-Real-IP");
            if (realIp != null && !realIp.isBlank()) {
                return realIp.trim();
            }
        }
        return remoteHost;
    }

    private static boolean isPrivateOrLoopback(InetAddress addr) {
        return addr.isLoopbackAddress() || addr.isSiteLocalAddress() || addr.isLinkLocalAddress() || addr.isAnyLocalAddress();
    }

    private static boolean isPrivateOrLoopbackString(String ip) {
        return "127.0.0.1".equals(ip)
                || "::1".equals(ip)
                || ip.startsWith("10.")
                || ip.startsWith("192.168.")
                || ip.startsWith("fc")
                || ip.startsWith("fd")
                || ip.matches("^172\\.(1[6-9]|2\\d|3[01])\\..*");
    }

    private static final class RateWindow {
        final long windowStart;
        final AtomicInteger count = new AtomicInteger(0);

        RateWindow(long windowStart) {
            this.windowStart = windowStart;
        }
    }
}
