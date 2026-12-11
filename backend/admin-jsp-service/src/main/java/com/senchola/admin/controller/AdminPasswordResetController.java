package com.senchola.admin.controller;

import com.senchola.admin.service.AdminPasswordResetService;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/jsp")
public class AdminPasswordResetController {

    private final AdminPasswordResetService resetService;

    public AdminPasswordResetController(AdminPasswordResetService resetService) {
        this.resetService = resetService;
    }

    @GetMapping("/forgot-password")
    public String forgotPasswordPage(
            @RequestParam(required = false, defaultValue = "false") boolean restart,
            HttpSession session,
            Model model
    ) {
        String sessionId = session.getId();
        if (restart) {
            resetService.clearSessionChallenge(sessionId);
        }
        model.addAttribute("step", resetService.getStepForSession(sessionId));
        model.addAttribute("maskedEmail", resetService.getMaskedTargetForSession(sessionId));
        model.addAttribute("emailConfigured", resetService.isEmailOtpConfigured());
        return "forgot-password";
    }

    @PostMapping("/forgot-password/send-otp")
    public String sendOtp(
            @RequestParam String username,
            @RequestParam String recoveryEmail,
            HttpSession session,
            RedirectAttributes redirectAttributes
    ) {
        try {
            String masked = resetService.initiateReset(username, recoveryEmail, session.getId());
            redirectAttributes.addFlashAttribute(
                    "flashOk",
                    "Step 1 verified. A 6-digit OTP has been sent to " + masked + " (valid for 10 minutes)."
            );
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashErr", ex.getMessage());
        }
        return "redirect:/jsp/forgot-password";
    }

    @PostMapping("/forgot-password/verify-otp")
    public String verifyOtp(
            @RequestParam String otp,
            HttpSession session,
            RedirectAttributes redirectAttributes
    ) {
        try {
            resetService.verifyOtp(otp, session.getId());
            redirectAttributes.addFlashAttribute(
                    "flashOk",
                    "2-Step Gmail OTP verified. Enter your new admin password below."
            );
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashErr", ex.getMessage());
        }
        return "redirect:/jsp/forgot-password";
    }

    @PostMapping("/forgot-password/reset")
    public String resetPassword(
            @RequestParam String newPassword,
            @RequestParam String confirmPassword,
            HttpSession session,
            RedirectAttributes redirectAttributes
    ) {
        try {
            resetService.completePasswordReset(newPassword, confirmPassword, session.getId());
            return "redirect:/jsp/login?reset=true";
        } catch (Exception ex) {
            redirectAttributes.addFlashAttribute("flashErr", ex.getMessage());
            return "redirect:/jsp/forgot-password";
        }
    }
}
