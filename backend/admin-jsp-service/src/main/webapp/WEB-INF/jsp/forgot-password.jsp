<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/png" href="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" />
    <link rel="shortcut icon" type="image/png" href="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" />
    <title>Forgot Password (2-Step Gmail OTP) | Senchola Admin Portal</title>
    <style>
        *, *::before, *::after { box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            margin: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px 16px;
            color: #0f172a;
            background:
                radial-gradient(680px 420px at 14% 12%, rgba(16, 185, 129, 0.18), transparent 62%),
                radial-gradient(620px 380px at 86% 88%, rgba(34, 211, 238, 0.16), transparent 62%),
                linear-gradient(145deg, #040d16 0%, #071928 52%, #0a2438 100%);
            position: relative;
            overflow-x: hidden;
        }
        body::before {
            content: "";
            position: fixed;
            inset: 0;
            pointer-events: none;
            background-image:
                linear-gradient(rgba(94, 234, 212, 0.04) 1px, transparent 1px),
                linear-gradient(90deg, rgba(94, 234, 212, 0.04) 1px, transparent 1px);
            background-size: 40px 40px;
            mask-image: radial-gradient(circle at 50% 45%, #000 35%, transparent 82%);
            -webkit-mask-image: radial-gradient(circle at 50% 45%, #000 35%, transparent 82%);
        }
        @keyframes senPortalReveal {
            from { opacity: 0; transform: translate3d(0, 14px, 0); }
            to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .card {
            position: relative;
            z-index: 1;
            width: 100%;
            max-width: 472px;
            border-radius: 20px;
            overflow: hidden;
            background: #ffffff;
            border: 1px solid rgba(94, 234, 212, 0.28);
            box-shadow: 0 28px 64px rgba(2, 10, 20, 0.56);
            animation: senPortalReveal 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .brand-crest {
            position: relative;
            padding: 24px 32px 22px;
            background: linear-gradient(135deg, #071420 0%, #0c2437 65%, #0e2e44 100%);
            border-bottom: 1px solid rgba(94, 234, 212, 0.22);
            color: #f8fafc;
        }
        .brand-crest::after {
            content: "";
            position: absolute;
            top: 0;
            left: 24px;
            right: 24px;
            height: 2px;
            background: linear-gradient(90deg, transparent, #22d3ee 35%, #10b981 65%, transparent);
        }
        .brand-lockup {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 14px;
        }
        .brand-identity {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .brand-mark {
            width: 42px;
            height: 42px;
            border-radius: 12px;
            background: linear-gradient(145deg, #0c2638 0%, #061420 100%);
            border: 1px solid rgba(94, 234, 212, 0.38);
            display: grid;
            place-items: center;
            flex-shrink: 0;
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 8px 18px rgba(4, 15, 26, 0.45);
        }
        .brand-wordmark {
            display: flex;
            flex-direction: column;
            line-height: 1.1;
        }
        .brand-name {
            font-size: 1.18rem;
            font-weight: 800;
            letter-spacing: -0.02em;
            color: #ffffff;
        }
        .brand-name span { color: #5eead4; }
        .brand-tag {
            margin-top: 2px;
            font-size: 0.68rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.14em;
            color: #94a3b8;
        }
        .security-badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 5px 10px;
            border-radius: 9999px;
            font-size: 0.7rem;
            font-weight: 700;
            color: #a7f3d0;
            background: rgba(16, 185, 129, 0.14);
            border: 1px solid rgba(94, 234, 212, 0.32);
        }
        h1 { margin: 0 0 6px; color: #ffffff; font-size: 1.36rem; font-weight: 800; letter-spacing: -0.015em; }
        .crest-sub { margin: 0; color: #cbd5e1; font-size: 0.86rem; line-height: 1.48; }
        .card-body { padding: 26px 32px 26px; background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); }
        .sub { margin: 0 0 18px; color: #475569; font-size: 0.88rem; line-height: 1.5; }
        .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 20px; }
        .step-pill { padding: 8px 6px; border-radius: 10px; font-size: 0.74rem; font-weight: 700; text-align: center; background: #f1f5f9; color: #64748b; border: 1px solid #cbd5e1; }
        .step-pill.is-active { background: linear-gradient(135deg, #ecfdf5, #e0f2fe); color: #076c5a; border-color: #0b8f77; }
        .step-pill.is-done { background: linear-gradient(135deg, #0b8f77, #0284c7); color: #ffffff; border-color: transparent; }
        label { display: block; font-weight: 700; font-size: 0.84rem; margin-bottom: 6px; color: #1e293b; }
        input[type=text], input[type=email], input[type=password] { width: 100%; padding: 11px 14px; border: 1.5px solid #cbd5e1; border-radius: 10px; background: #ffffff; color: #0f172a; margin-bottom: 14px; font-size: 0.94rem; transition: border-color 0.18s ease; }
        input:focus { outline: none; border-color: #0b8f77; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15); }
        button { width: 100%; background: linear-gradient(135deg, #0b8f77 0%, #0d9488 55%, #0284c7 100%); color: #ffffff; border: 0; border-radius: 11px; padding: 13px 16px; font-weight: 700; font-size: 0.95rem; cursor: pointer; transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease; box-shadow: 0 10px 22px rgba(11, 143, 119, 0.28); }
        button:hover { transform: translate3d(0, -1.5px, 0); opacity: 0.95; }
        .alert { padding: 10px 12px; border-radius: 10px; margin-bottom: 16px; font-size: 0.85rem; font-weight: 600; line-height: 1.45; }
        .alert-err { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        .alert-ok { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
        .alert-warn { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
        .hint { font-size: 0.8rem; color: #64748b; margin: -8px 0 14px; }
        .links { display: flex; justify-content: space-between; align-items: center; margin-top: 18px; padding-top: 16px; border-top: 1px solid #e2e8f0; gap: 10px; flex-wrap: wrap; }
        .link-teal { color: #076c5a; text-decoration: none; font-size: 0.85rem; font-weight: 700; transition: color 0.18s ease; }
        .link-teal:hover { color: #0284c7; }
        @media (max-width: 440px) {
            .brand-crest, .card-body { padding: 22px 18px; }
            .steps { gap: 6px; }
            .step-pill { font-size: 0.7rem; padding: 6px 4px; }
        }
    </style>
</head>
<body>
<div class="card">
    <div class="brand-crest">
        <div class="brand-lockup">
            <div class="brand-identity">
                <div class="brand-mark">
                    <img src="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" alt="Senchola Logo" width="24" height="24" style="display:block; object-fit:contain; filter:brightness(1.26) saturate(1.12);" />
                </div>
                <div class="brand-wordmark">
                    <span class="brand-name">sench<span>ola</span></span>
                    <span class="brand-tag">Account Recovery</span>
                </div>
            </div>
            <span class="security-badge">Gmail 2FA</span>
        </div>
        <h1>2-Step Admin Password Reset</h1>
        <p class="crest-sub">Confirm the authorized administrator account and Gmail address, then verify the 6-digit OTP.</p>
    </div>

    <div class="card-body">
    <div class="steps">
        <div class="step-pill ${step == 'REQUEST' ? 'is-active' : 'is-done'}">1. Gmail Check</div>
        <div class="step-pill ${step == 'VERIFY' ? 'is-active' : (step == 'RESET' ? 'is-done' : '')}">2. OTP Verify</div>
        <div class="step-pill ${step == 'RESET' ? 'is-active' : ''}">3. New Password</div>
    </div>

    <c:if test="${not empty flashErr}">
        <div class="alert alert-err"><c:out value="${flashErr}" /></div>
    </c:if>
    <c:if test="${not empty flashOk}">
        <div class="alert alert-ok"><c:out value="${flashOk}" /></div>
    </c:if>
    <c:if test="${!emailConfigured}">
        <div class="alert alert-warn">Gmail SMTP is not configured in <code>.env</code> (set <code>GMAIL_USER</code> and <code>GMAIL_APP_PASSWORD</code>) to send OTP emails.</div>
    </c:if>

    <c:choose>
        <c:when test="${step == 'VERIFY'}">
            <p class="sub" style="margin-bottom:14px;">
                Enter the 6-digit OTP sent to <strong><c:out value="${maskedEmail}" /></strong>.
            </p>
            <form method="post" action="${pageContext.request.contextPath}/jsp/forgot-password/verify-otp">
                <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                <label for="otp">6-Digit Gmail OTP</label>
                <input id="otp" name="otp" type="text" required maxlength="6" pattern="\d{6}" inputmode="numeric" autocomplete="one-time-code" placeholder="Enter 6-digit OTP" />
                <button type="submit">Verify Gmail OTP</button>
            </form>
        </c:when>

        <c:when test="${step == 'RESET'}">
            <form method="post" action="${pageContext.request.contextPath}/jsp/forgot-password/reset">
                <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                <label for="newPassword">New Admin Password</label>
                <input id="newPassword" name="newPassword" type="password" required minlength="8" autocomplete="new-password" />
                <p class="hint">Minimum 8 characters, including at least one letter and one number.</p>
                <label for="confirmPassword">Confirm New Password</label>
                <input id="confirmPassword" name="confirmPassword" type="password" required minlength="8" autocomplete="new-password" />
                <button type="submit">Update Admin Password</button>
            </form>
        </c:when>

        <c:otherwise>
            <form method="post" action="${pageContext.request.contextPath}/jsp/forgot-password/send-otp">
                <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                <label for="username">Authorized Admin Username</label>
                <input id="username" name="username" type="text" required autocomplete="username" placeholder="Enter admin username" />
                <label for="recoveryEmail">Authorized Gmail Address</label>
                <input id="recoveryEmail" name="recoveryEmail" type="email" required autocomplete="email" placeholder="Enter authorized Gmail" />
                <button type="submit">Send 2-Step Verification OTP</button>
            </form>
        </c:otherwise>
    </c:choose>

    <div class="links">
        <a class="link-teal" href="${pageContext.request.contextPath}/jsp/login">&larr; Back to Admin Sign In</a>
        <c:if test="${step != 'REQUEST'}">
            <a class="link-teal" href="${pageContext.request.contextPath}/jsp/forgot-password?restart=true">Start Over</a>
        </c:if>
    </div>
    <p style="margin:18px 0 0; font-size:0.78rem; color:#64748b; text-align:center;">
        Copyright &copy; 2026 Senchola Technology Solutions. All rights reserved.
    </p>
</div>
</body>
</html>
