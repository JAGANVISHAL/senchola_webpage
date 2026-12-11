package com.senchola.admin.config;

import com.senchola.admin.service.AdminPasswordResetService;
import jakarta.servlet.DispatcherType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;

import java.nio.file.Paths;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public InMemoryUserDetailsManager userDetailsService(
            @Value("${app.admin.username}") String username,
            @Value("${app.admin.password}") String password,
            @Value("${app.admin.credentials-file:./data/admin-credentials.properties}") String credentialsFile,
            PasswordEncoder encoder
    ) {
        String initialHash = AdminPasswordResetService.loadPersistedOrDefaultHash(
                Paths.get(credentialsFile).toAbsolutePath().normalize(),
                username,
                password,
                encoder
        );
        UserDetails admin = User.builder()
                .username(username)
                .password(initialHash)
                .roles("ADMIN")
                .build();
        return new InMemoryUserDetailsManager(admin);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .headers(headers -> headers
                        .contentTypeOptions(Customizer.withDefaults())
                        .frameOptions(frame -> frame.sameOrigin())
                        .referrerPolicy(ref -> ref.policy(
                                ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN
                        ))
                )
                .authorizeHttpRequests(auth -> auth
                        .dispatcherTypeMatchers(DispatcherType.FORWARD, DispatcherType.ERROR).permitAll()
                        .requestMatchers(
                                "/jsp/login",
                                "/jsp/forgot-password",
                                "/jsp/forgot-password/**",
                                "/jsp/assets/**",
                                "/WEB-INF/jsp/**",
                                "/actuator/health",
                                "/actuator/info"
                        ).permitAll()
                        .requestMatchers("/jsp/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated()
                )
                .formLogin(form -> form
                        .loginPage("/jsp/login")
                        .loginProcessingUrl("/jsp/login")
                        .defaultSuccessUrl("/jsp/admin/dashboard", true)
                        .failureUrl("/jsp/login?error=true")
                        .permitAll()
                )
                .logout(logout -> logout
                        .logoutUrl("/jsp/logout")
                        .logoutSuccessUrl("/jsp/login?logout=true")
                        .invalidateHttpSession(true)
                        .deleteCookies("JSESSIONID")
                        .permitAll()
                )
                .exceptionHandling(ex -> ex
                        .accessDeniedHandler((req, res, err) -> {
                            String xhr = req.getHeader("X-Requested-With");
                            String accept = req.getHeader("Accept");
                            if ("XMLHttpRequest".equalsIgnoreCase(xhr) || (accept != null && accept.contains("application/json"))) {
                                res.setStatus(403);
                                res.setContentType("application/json;charset=UTF-8");
                                res.getWriter().write("{\"ok\":false,\"message\":\"Session expired. Please reload and sign in again.\"}");
                                return;
                            }
                            res.sendRedirect(req.getContextPath() + "/jsp/login?expired=true");
                        })
                );
        return http.build();
    }
}
