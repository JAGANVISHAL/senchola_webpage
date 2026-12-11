package com.senchola.inquiry.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Validates uploaded attachments strictly in memory (extension, binary magic-byte inspection,
 * zip-bomb/archive inner executable inspection, PDF script action checks, and polyglot payload guards)
 * without writing user-submitted files to local disk directories.
 */
@Service
public class SecureFileStorageService {

    private static final long MAX_BYTES = 5L * 1024L * 1024L;
    private static final long MAX_SINGLE_ENTRY_BYTES = 10L * 1024L * 1024L;
    private static final long MAX_UNCOMPRESSED_ARCHIVE_BYTES = 30L * 1024L * 1024L;
    private static final int MAX_ARCHIVE_ENTRIES = 250;
    private static final Set<String> DANGEROUS_INNER_EXTENSIONS = Set.of(
            "exe", "dll", "bat", "cmd", "ps1", "ps2", "psm1", "psd1", "vbs", "vbe",
            "js", "jse", "jar", "war", "ear", "class", "com", "scr", "hta", "html",
            "htm", "svg", "php", "jsp", "jspx", "asp", "aspx", "py", "pyw", "rb",
            "rbw", "sh", "msi", "reg", "lnk", "iso", "img", "cab", "wsf", "wsh",
            "sct", "chm", "url", "scf", "cpl", "inf", "pif", "vba", "docm", "xlsm",
            "pptm", "dotm", "xll", "application"
    );

    private final Path legacyUploadRoot;

    public SecureFileStorageService(@Value("${app.upload.dir:./uploads}") String uploadDir) {
        this.legacyUploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public StoredFile store(MultipartFile file, Set<String> allowedExtensions) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        if (file.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded file exceeds 5 MB limit.");
        }

        String rawFilename = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        if (rawFilename.indexOf('\0') >= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded filename contains disallowed null bytes.");
        }
        String strippedName = Paths.get(rawFilename).getFileName().toString().trim();
        if (strippedName.contains(":") || strippedName.contains(";")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded filename contains disallowed stream or delimiter characters.");
        }
        while (strippedName.endsWith(".")) {
            strippedName = strippedName.substring(0, strippedName.length() - 1).trim();
        }
        String originalName = strippedName.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (originalName.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded filename is invalid.");
        }
        if (originalName.length() > 180) {
            originalName = originalName.substring(originalName.length() - 180);
        }
        if (hasDangerousMultiExtension(originalName)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Disguised double-extension payloads are rejected.");
        }

        int dotIdx = originalName.lastIndexOf('.');
        String ext = dotIdx >= 0 ? originalName.substring(dotIdx + 1).toLowerCase(Locale.ENGLISH) : "";
        if (!allowedExtensions.contains(ext)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported file type '." + ext + "'. Allowed: " + allowedExtensions
            );
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read uploaded file.");
        }
        if (bytes.length == 0 || bytes.length > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded file size is invalid.");
        }

        validateSignature(ext, bytes);
        return new StoredFile(originalName, bytes, bytes.length);
    }

    /** Fallback lookup for any pre-migration legacy file already stored on disk. */
    public Path resolveStoredPath(String storageName) {
        if (storageName == null || storageName.isBlank()) {
            return null;
        }
        Path candidate = legacyUploadRoot.resolve(storageName).normalize();
        if (!candidate.startsWith(legacyUploadRoot) || !Files.isRegularFile(candidate)) {
            return null;
        }
        return candidate;
    }

    private static void validateSignature(String ext, byte[] bytes) {
        if (startsWithBytes(bytes, 0x4D, 0x5A) // Windows PE .exe/.dll (MZ)
                || startsWithBytes(bytes, 0x7F, 0x45, 0x4C, 0x46) // Linux ELF
                || startsWithBytes(bytes, 0x23, 0x21) // Unix script #!
                || startsWithBytes(bytes, 0x4C, 0x00, 0x00, 0x00, 0x01, 0x14, 0x02, 0x00) // Windows .lnk
                || startsWithBytes(bytes, 0x64, 0x65, 0x78, 0x0A) // Android DEX
                || startsWithBytes(bytes, 0xFE, 0xED, 0xFA, 0xCE)
                || startsWithBytes(bytes, 0xFE, 0xED, 0xFA, 0xCF)
                || startsWithBytes(bytes, 0xCE, 0xFA, 0xED, 0xFE)
                || startsWithBytes(bytes, 0xCF, 0xFA, 0xED, 0xFE)
                || startsWithBytes(bytes, 0xCA, 0xFE, 0xBA, 0xBE)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Executable or script payloads are rejected.");
        }

        boolean valid = switch (ext) {
            case "pdf" -> hasPdfHeader(bytes) && isSafePdfPayload(bytes);
            case "png" -> startsWithBytes(bytes, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A) && !containsPolyglotScript(bytes);
            case "jpg", "jpeg" -> startsWithBytes(bytes, 0xFF, 0xD8, 0xFF) && !containsPolyglotScript(bytes);
            case "zip", "docx" -> (startsWithBytes(bytes, 0x50, 0x4B, 0x03, 0x04)
                    || startsWithBytes(bytes, 0x50, 0x4B, 0x05, 0x06)) && isSafeArchive(ext, bytes);
            case "doc" -> startsWithBytes(bytes, 0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1) && isSafeOleDocument(bytes);
            case "txt" -> isSafePlainText(bytes);
            default -> false;
        };

        if (!valid) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File content failed malware/signature validation for '." + ext + "'."
            );
        }
    }

    private static boolean hasPdfHeader(byte[] bytes) {
        int limit = Math.min(bytes.length - 5, 1024);
        for (int i = 0; i <= limit; i++) {
            if (bytes[i] == '%' && bytes[i + 1] == 'P' && bytes[i + 2] == 'D'
                    && bytes[i + 3] == 'F' && bytes[i + 4] == '-') {
                return true;
            }
        }
        return false;
    }

    private static boolean isSafePdfPayload(byte[] bytes) {
        String raw = new String(bytes, StandardCharsets.ISO_8859_1);
        String structural = stripPdfBinaryStreams(raw);
        String decoded = decodePdfHexEscapes(structural).toLowerCase(Locale.ENGLISH);
        return !decoded.contains("/javascript")
                && !containsPdfToken(decoded, "/js")
                && !decoded.contains("/launch")
                && !containsPdfToken(decoded, "/openaction")
                && !containsPdfToken(decoded, "/aa")
                && !decoded.contains("/richmedia")
                && !decoded.contains("/embeddedfile")
                && !decoded.contains("/submitform")
                && !decoded.contains("/importdata")
                && !containsPdfToken(decoded, "/gotor")
                && !containsPdfToken(decoded, "/xfa")
                && !decoded.contains("<?php")
                && !decoded.contains("<script")
                && !decoded.contains("<svg");
    }

    /**
     * Removes paired binary `stream ... endstream` object payloads (compressed fonts/images)
     * so PDF dictionary security checks scan actual PDF structure without binary byte false-positives.
     */
    private static String stripPdfBinaryStreams(String raw) {
        if (!raw.contains("stream") || !raw.contains("endstream")) {
            return raw;
        }
        StringBuilder out = new StringBuilder(raw.length());
        int pos = 0;
        while (pos < raw.length()) {
            int streamIdx = raw.indexOf("stream", pos);
            if (streamIdx < 0) {
                out.append(raw, pos, raw.length());
                break;
            }
            boolean validPrefix = streamIdx == 0 || !Character.isLetterOrDigit(raw.charAt(streamIdx - 1));
            int afterStream = streamIdx + 6;
            boolean validSuffix = afterStream < raw.length()
                    && (raw.charAt(afterStream) == '\r' || raw.charAt(afterStream) == '\n');
            if (!validPrefix || !validSuffix) {
                out.append(raw, pos, streamIdx + 6);
                pos = streamIdx + 6;
                continue;
            }
            int endStreamIdx = raw.indexOf("endstream", afterStream);
            if (endStreamIdx < 0) {
                out.append(raw, pos, raw.length());
                break;
            }
            out.append(raw, pos, afterStream).append("\n");
            pos = endStreamIdx + 9;
        }
        return out.toString();
    }

    private static boolean containsPdfToken(String text, String token) {
        int idx = 0;
        while ((idx = text.indexOf(token, idx)) >= 0) {
            int after = idx + token.length();
            if (after >= text.length()) {
                return true;
            }
            char next = text.charAt(after);
            if (!Character.isLetterOrDigit(next) && next != '_') {
                return true;
            }
            idx = after;
        }
        return false;
    }

    private static String decodePdfHexEscapes(String raw) {
        if (!raw.contains("#")) return raw;
        StringBuilder out = new StringBuilder(raw.length());
        for (int i = 0; i < raw.length(); i++) {
            char c = raw.charAt(i);
            if (c == '#' && i + 2 < raw.length()) {
                int hi = Character.digit(raw.charAt(i + 1), 16);
                int lo = Character.digit(raw.charAt(i + 2), 16);
                if (hi >= 0 && lo >= 0) {
                    out.append((char) ((hi << 4) | lo));
                    i += 2;
                    continue;
                }
            }
            out.append(c);
        }
        return out.toString();
    }

    private static boolean isSafeOleDocument(byte[] bytes) {
        String lower = new String(bytes, StandardCharsets.ISO_8859_1).toLowerCase(Locale.ENGLISH);
        boolean hasAutoMacro = lower.contains("autoopen")
                || lower.contains("document_open")
                || lower.contains("workbook_open");
        boolean hasShellTrigger = lower.contains("powershell")
                || lower.contains("cmd.exe")
                || lower.contains("wscript.shell")
                || lower.contains("shell(");
        return !lower.contains("vbaproject")
                && !lower.contains("_vba_project")
                && !(hasAutoMacro && hasShellTrigger)
                && !lower.contains("wscript.shell")
                && !lower.contains("urldownloadtofile")
                && !lower.contains("<?php")
                && !lower.contains("<script")
                && !lower.contains("<iframe");
    }

    private static boolean isSafeArchive(String ext, byte[] bytes) {
        int entries = 0;
        long totalRead = 0L;
        byte[] buf = new byte[8192];
        try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(bytes))) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                entries++;
                if (entries > MAX_ARCHIVE_ENTRIES) {
                    return false;
                }
                String name = entry.getName() == null ? "" : entry.getName().toLowerCase(Locale.ENGLISH);
                if (name.indexOf('\0') >= 0 || name.contains("..") || name.startsWith("/") || name.startsWith("\\") || name.contains(":")) {
                    return false;
                }
                if ("docx".equals(ext) && (name.contains("vbaproject.bin") || name.startsWith("word/activex/") || name.contains("/activex/"))) {
                    return false;
                }
                String entryFile = name;
                int slash = Math.max(name.lastIndexOf('/'), name.lastIndexOf('\\'));
                if (slash >= 0) entryFile = name.substring(slash + 1);
                if (hasDangerousMultiExtension(entryFile)) {
                    return false;
                }
                int dot = entryFile.lastIndexOf('.');
                if (dot >= 0) {
                    String innerExt = entryFile.substring(dot + 1);
                    if (DANGEROUS_INNER_EXTENSIONS.contains(innerExt)) {
                        return false;
                    }
                }
                long compressedSize = entry.getCompressedSize();
                long entryRead = 0L;
                int n;
                while ((n = zis.read(buf)) > 0) {
                    entryRead += n;
                    totalRead += n;
                    if (entryRead > MAX_SINGLE_ENTRY_BYTES || totalRead > MAX_UNCOMPRESSED_ARCHIVE_BYTES) {
                        return false;
                    }
                    if (compressedSize > 0 && entryRead > Math.max(compressedSize * 120L, 2L * 1024L * 1024L)) {
                        return false;
                    }
                }
            }
            return entries > 0 || startsWithBytes(bytes, 0x50, 0x4B, 0x05, 0x06);
        } catch (IOException ex) {
            return false;
        }
    }

    private static final Set<String> DANGEROUS_DOUBLE_EXTENSIONS = Set.of(
            "exe", "dll", "bat", "cmd", "ps1", "ps2", "psm1", "psd1", "vbs", "vbe",
            "scr", "msi", "com", "pif", "hta", "jar", "war", "php", "jsp", "jspx",
            "asp", "aspx", "lnk", "wsf", "wsh", "sct", "cpl", "inf", "reg"
    );

    private static boolean hasDangerousMultiExtension(String filename) {
        if (filename == null || filename.isBlank()) return false;
        String[] parts = filename.toLowerCase(Locale.ENGLISH).split("\\.");
        if (parts.length < 3) return false;
        String immediatePrior = parts[parts.length - 2];
        return DANGEROUS_DOUBLE_EXTENSIONS.contains(immediatePrior);
    }

    private static boolean containsPolyglotScript(byte[] bytes) {
        String lower = new String(bytes, StandardCharsets.ISO_8859_1).toLowerCase(Locale.ENGLISH);
        return lower.contains("<script")
                || lower.contains("<?php")
                || lower.contains("<?=")
                || lower.contains("<svg")
                || lower.contains("<iframe")
                || lower.contains("<html")
                || lower.contains("<!doctype")
                || lower.contains("this program cannot be run in dos mode")
                || lower.contains("wscript.shell")
                || lower.contains("powershell");
    }

    private static boolean isSafePlainText(byte[] bytes) {
        for (byte raw : bytes) {
            int u = raw & 0xFF;
            if ((u <= 0x08) || u == 0x0B || u == 0x0C || (u >= 0x0E && u <= 0x1F) || u == 0x7F) {
                return false;
            }
        }
        String sample = new String(bytes, 0, Math.min(bytes.length, 16384), StandardCharsets.UTF_8)
                .toLowerCase(Locale.ENGLISH);
        return !sample.contains("<script")
                && !sample.contains("<iframe")
                && !sample.contains("<object")
                && !sample.contains("<embed")
                && !sample.contains("<svg")
                && !sample.contains("<form")
                && !sample.contains("<?php")
                && !sample.contains("<%")
                && !sample.contains("<html")
                && !sample.contains("<!doctype")
                && !sample.contains("javascript:")
                && !sample.contains("vbscript:")
                && !sample.contains("data:text/html")
                && !sample.contains("document.cookie")
                && !sample.contains("eval(")
                && !sample.contains("${jndi:")
                && !sample.contains("onerror=")
                && !sample.contains("onload=");
    }

    private static boolean startsWithBytes(byte[] bytes, int... signature) {
        if (bytes.length < signature.length) return false;
        for (int i = 0; i < signature.length; i++) {
            if ((bytes[i] & 0xFF) != signature[i]) return false;
        }
        return true;
    }

    public record StoredFile(String originalName, byte[] data, long sizeBytes) {
        public StoredFile {
            data = data == null ? new byte[0] : Arrays.copyOf(data, data.length);
        }
    }
}
