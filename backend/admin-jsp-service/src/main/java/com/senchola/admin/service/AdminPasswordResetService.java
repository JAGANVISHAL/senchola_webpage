package com.senchola.admin.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Properties;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * Handles 2-step Gmail OTP verification and persisted password rotation for the Admin JSP portal.
 */
@Service
public class AdminPasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(AdminPasswordResetService.class);
    private static final Duration OTP_TTL = Duration.ofMinutes(10);
    private static final Duration RESEND_COOLDOWN = Duration.ofSeconds(30);
    private static final int MAX_OTP_ATTEMPTS = 5;

    private final InMemoryUserDetailsManager userDetailsManager;
    private final PasswordEncoder passwordEncoder;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final SecureRandom secureRandom = new SecureRandom();

    private final String adminUsername;
    private final Set<String> authorizedEmails;
    private final boolean mailEnabled;
    private final String smtpUsername;
    private final String smtpPassword;
    private final Path credentialsFile;

    private final ConcurrentMap<String, OtpChallenge> challengesBySession = new ConcurrentHashMap<>();
    private volatile Instant lastOtpSentAt = Instant.EPOCH;

    public AdminPasswordResetService(
            InMemoryUserDetailsManager userDetailsManager,
            PasswordEncoder passwordEncoder,
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.admin.username}") String adminUsername,
            @Value("${app.admin.recovery-email:}") String recoveryEmails,
            @Value("${app.mail.enabled:true}") boolean mailEnabled,
            @Value("${spring.mail.username:}") String smtpUsername,
            @Value("${spring.mail.password:}") String smtpPassword,
            @Value("${app.admin.credentials-file:./data/admin-credentials.properties}") String credentialsFile
    ) {
        this.userDetailsManager = userDetailsManager;
        this.passwordEncoder = passwordEncoder;
        this.mailSenderProvider = mailSenderProvider;
        this.adminUsername = adminUsername == null ? "" : adminUsername.trim();
        this.mailEnabled = mailEnabled;
        this.smtpUsername = smtpUsername == null ? "" : smtpUsername.trim();
        this.smtpPassword = smtpPassword == null ? "" : smtpPassword.trim();
        this.credentialsFile = Paths.get(credentialsFile).toAbsolutePath().normalize();

        Set<String> allowed = new LinkedHashSet<>();
        addEmailList(allowed, recoveryEmails);
        addEmailList(allowed, this.smtpUsername);
        this.authorizedEmails = Set.copyOf(allowed);
    }

    public boolean isEmailOtpConfigured() {
        return mailEnabled
                && mailSenderProvider.getIfAvailable() != null
                && !smtpUsername.isBlank()
                && !smtpPassword.isBlank()
                && !authorizedEmails.isEmpty();
    }

    public String getStepForSession(String sessionId) {
        OtpChallenge ch = sessionId != null ? challengesBySession.get(sessionId) : null;
        if (ch == null || Instant.now().isAfter(ch.expiresAt)) {
            if (sessionId != null) challengesBySession.remove(sessionId);
            return "REQUEST";
        }
        return ch.verified ? "RESET" : "VERIFY";
    }

    public String getMaskedTargetForSession(String sessionId) {
        OtpChallenge ch = sessionId != null ? challengesBySession.get(sessionId) : null;
        return ch != null ? ch.maskedEmail : "";
    }

    public void clearSessionChallenge(String sessionId) {
        if (sessionId != null) {
            challengesBySession.remove(sessionId);
        }
    }

    public String initiateReset(String rawUsername, String rawEmail, String sessionId) {
        String userInput = rawUsername == null ? "" : rawUsername.trim();
        String emailInput = rawEmail == null ? "" : rawEmail.trim().toLowerCase(Locale.ROOT);

        boolean userMatch = constantTimeEquals(userInput, adminUsername);
        boolean emailMatch = !emailInput.isEmpty() && authorizedEmails.stream().anyMatch(e -> constantTimeEquals(emailInput, e));
        if (!userMatch || !emailMatch) {
            throw new IllegalArgumentException("Verification failed. Both admin username and authorized Gmail address must match.");
        }
        if (!isEmailOtpConfigured()) {
            throw new IllegalStateException("Gmail 2-Step verification is not configured on the server (set GMAIL_USER and GMAIL_APP_PASSWORD).");
        }

        Instant now = Instant.now();
        if (now.isBefore(lastOtpSentAt.plus(RESEND_COOLDOWN))) {
            long waitSec = Duration.between(now, lastOtpSentAt.plus(RESEND_COOLDOWN)).toSeconds() + 1;
            throw new IllegalStateException("Please wait " + waitSec + " seconds before requesting another OTP.");
        }

        String otp = String.format(Locale.ENGLISH, "%06d", secureRandom.nextInt(1_000_000));
        String salt = UUID.randomUUID().toString();
        byte[] hash = sha256(salt + ":" + otp);
        String masked = maskEmail(emailInput);

        sendOtpEmail(emailInput, otp);
        lastOtpSentAt = now;
        challengesBySession.put(sessionId, new OtpChallenge(
                sessionId,
                emailInput,
                masked,
                salt,
                hash,
                now.plus(OTP_TTL)
        ));
        return masked;
    }

    public void verifyOtp(String rawOtp, String sessionId) {
        OtpChallenge ch = sessionId != null ? challengesBySession.get(sessionId) : null;
        if (ch == null) {
            throw new IllegalArgumentException("No active verification session. Please request a new Gmail OTP.");
        }
        if (Instant.now().isAfter(ch.expiresAt)) {
            challengesBySession.remove(sessionId);
            throw new IllegalArgumentException("The OTP has expired. Please request a new Gmail OTP.");
        }

        String candidate = rawOtp == null ? "" : rawOtp.trim();
        if (!candidate.matches("^\\d{6}$")) {
            ch.attemptsLeft--;
            if (ch.attemptsLeft <= 0) {
                challengesBySession.remove(sessionId);
                throw new IllegalArgumentException("Too many incorrect attempts. Please start over and request a new OTP.");
            }
            throw new IllegalArgumentException("Enter the 6-digit OTP sent to your Gmail (" + ch.attemptsLeft + " attempt(s) left).");
        }

        byte[] candidateHash = sha256(ch.salt + ":" + candidate);
        if (!MessageDigest.isEqual(ch.otpHash, candidateHash)) {
            ch.attemptsLeft--;
            if (ch.attemptsLeft <= 0) {
                challengesBySession.remove(sessionId);
                throw new IllegalArgumentException("Too many incorrect OTP attempts. Challenge locked; request a new OTP.");
            }
            throw new IllegalArgumentException("Invalid Gmail OTP (" + ch.attemptsLeft + " attempt(s) remaining).");
        }

        ch.verified = true;
        ch.expiresAt = Instant.now().plus(Duration.ofMinutes(5));
    }

    public void completePasswordReset(String newPassword, String confirmPassword, String sessionId) {
        OtpChallenge ch = sessionId != null ? challengesBySession.get(sessionId) : null;
        if (ch == null || !ch.verified || Instant.now().isAfter(ch.expiresAt)) {
            if (sessionId != null) challengesBySession.remove(sessionId);
            throw new IllegalStateException("Two-step verification has expired or is incomplete. Verify a fresh Gmail OTP first.");
        }

        if (newPassword == null || newPassword.length() < 8 || newPassword.length() > 128) {
            throw new IllegalArgumentException("New password must be between 8 and 128 characters.");
        }
        boolean hasLetter = newPassword.chars().anyMatch(Character::isLetter);
        boolean hasDigit = newPassword.chars().anyMatch(Character::isDigit);
        if (!hasLetter || !hasDigit) {
            throw new IllegalArgumentException("New password must contain at least one letter and one number.");
        }
        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException("New password and confirm password do not match.");
        }

        String encoded = passwordEncoder.encode(newPassword);
        UserDetails existing = userDetailsManager.loadUserByUsername(adminUsername);
        userDetailsManager.updatePassword(existing, encoded);
        persistCredentialsHash(credentialsFile, adminUsername, encoded);

        challengesBySession.remove(sessionId);
        sendPasswordChangedAlert(ch.targetEmail);
    }

    public static String loadPersistedOrDefaultHash(
            Path file,
            String username,
            String defaultPlainPassword,
            PasswordEncoder encoder
    ) {
        if (Files.isRegularFile(file)) {
            Properties props = new Properties();
            try (InputStream in = Files.newInputStream(file)) {
                props.load(in);
                String storedUser = props.getProperty("username", "");
                String storedHash = props.getProperty("passwordHash", "");
                if (username.equals(storedUser) && storedHash.startsWith("$2")) {
                    return storedHash;
                }
            } catch (IOException ex) {
                log.warn("Unable to read persisted admin credentials at {}: {}", file, ex.getMessage());
            }
        }
        return encoder.encode(defaultPlainPassword);
    }

    private static void persistCredentialsHash(Path file, String username, String bcryptHash) {
        try {
            if (file.getParent() != null) {
                Files.createDirectories(file.getParent());
            }
            Properties props = new Properties();
            props.setProperty("username", username);
            props.setProperty("passwordHash", bcryptHash);
            props.setProperty("updatedAt", Instant.now().toString());
            try (OutputStream out = Files.newOutputStream(file)) {
                props.store(out, "Senchola Admin JSP persisted credentials (BCrypt hash only)");
            }
            try {
                Set<java.nio.file.attribute.PosixFilePermission> perms =
                        java.nio.file.attribute.PosixFilePermissions.fromString("rw-------");
                Files.setPosixFilePermissions(file, perms);
            } catch (UnsupportedOperationException ignored) {
                // Non-POSIX filesystems (e.g. Windows NTFS) inherit ACLs
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Password updated in memory, but failed writing credentials file: " + ex.getMessage(), ex);
        }
    }

    private void sendOtpEmail(String toEmail, String otp) {
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (sender == null) {
            throw new IllegalStateException("Gmail mail sender unavailable.");
        }
        try {
            MimeMessage msg = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, false, StandardCharsets.UTF_8.name());
            helper.setFrom(smtpUsername, "Senchola Admin Security");
            helper.setTo(toEmail);
            helper.setSubject("Senchola Admin 2-Step Verification Code (OTP)");
            helper.setText(
                    "Senchola Admin Portal - Password Reset Verification\n\n"
                    + "Your 6-digit One-Time Password (OTP) is: " + otp + "\n\n"
                    + "This code expires in 10 minutes and allows resetting the Admin Portal password.\n"
                    + "If you did not request this reset, do NOT share this code and ignore this email.",
                    false
            );
            sender.send(msg);
        } catch (Exception ex) {
            log.warn("Failed sending admin OTP email: {}", ex.getMessage());
            throw new IllegalStateException("Could not deliver Gmail OTP right now. Check mail configuration or try again shortly.", ex);
        }
    }

    private void sendPasswordChangedAlert(String verifiedEmail) {
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (sender == null || smtpUsername.isBlank()) return;
        try {
            MimeMessage msg = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, false, StandardCharsets.UTF_8.name());
            helper.setFrom(smtpUsername, "Senchola Admin Security");
            helper.setTo(verifiedEmail);
            helper.setSubject("Security Alert: Senchola Admin Password Changed");
            helper.setText(
                    "Hello Admin,\n\n"
                    + "The Senchola JSP Admin Portal password for account '" + adminUsername + "' was just updated "
                    + "after passing 2-Step Gmail OTP verification at " + Instant.now() + ".\n\n"
                    + "If this was you, no action is needed.",
                    false
            );
            sender.send(msg);
        } catch (Exception ex) {
            log.warn("Password change alert email failed: {}", ex.getMessage());
        }
    }

    private static void addEmailList(Set<String> target, String raw) {
        if (raw == null || raw.isBlank()) return;
        Arrays.stream(raw.split("[,;]+"))
                .map(s -> s.trim().toLowerCase(Locale.ROOT))
                .filter(s -> !s.isEmpty() && s.contains("@"))
                .forEach(target::add);
    }

    private static boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8)
        );
    }

    private static byte[] sha256(String input) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(input.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private static String maskEmail(String email) {
        int at = email.indexOf('@');
        if (at <= 1) return "***" + (at >= 0 ? email.substring(at) : "");
        return email.substring(0, Math.min(2, at)) + "***" + email.substring(at);
    }

    private static final class OtpChallenge {
        final String sessionId;
        final String targetEmail;
        final String maskedEmail;
        final String salt;
        final byte[] otpHash;
        Instant expiresAt;
        int attemptsLeft = MAX_OTP_ATTEMPTS;
        boolean verified = false;

        OtpChallenge(String sessionId, String targetEmail, String maskedEmail, String salt, byte[] otpHash, Instant expiresAt) {
            this.sessionId = sessionId;
            this.targetEmail = targetEmail;
            this.maskedEmail = maskedEmail;
            this.salt = salt;
            this.otpHash = otpHash;
            this.expiresAt = expiresAt;
        }
    }
}
