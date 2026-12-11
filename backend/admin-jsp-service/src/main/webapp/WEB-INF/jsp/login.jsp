<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/png" href="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" />
    <link rel="shortcut icon" type="image/png" href="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" />
    <title>Admin Login | Senchola Technology Solutions (JSP)</title>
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
            max-width: 448px;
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
        .brand-name span {
            color: #5eead4;
        }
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
            letter-spacing: 0.04em;
            color: #a7f3d0;
            background: rgba(16, 185, 129, 0.14);
            border: 1px solid rgba(94, 234, 212, 0.32);
        }
        .security-dot {
            width: 7px;
            height: 7px;
            border-radius: 9999px;
            background: #34d399;
        }
        h1 {
            margin: 0 0 6px;
            color: #ffffff;
            font-size: 1.38rem;
            font-weight: 800;
            letter-spacing: -0.015em;
        }
        .crest-sub {
            margin: 0;
            color: #cbd5e1;
            font-size: 0.86rem;
            line-height: 1.48;
        }
        .card-body {
            padding: 28px 32px 26px;
            background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
        }
        label {
            display: block;
            font-weight: 700;
            font-size: 0.84rem;
            letter-spacing: 0.02em;
            color: #1e293b;
            margin-bottom: 6px;
        }
        input[type=text], input[type=password] {
            width: 100%;
            padding: 11px 14px;
            border: 1.5px solid #cbd5e1;
            border-radius: 10px;
            background: #ffffff;
            color: #0f172a;
            margin-bottom: 16px;
            font-size: 0.94rem;
            transition: border-color 0.18s ease, background-color 0.18s ease;
        }
        input[type=text]:focus, input[type=password]:focus {
            outline: none;
            border-color: #0b8f77;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
        }
        button {
            width: 100%;
            background: linear-gradient(135deg, #0b8f77 0%, #0d9488 55%, #0284c7 100%);
            color: #ffffff;
            border: 0;
            border-radius: 11px;
            padding: 13px 16px;
            font-weight: 700;
            font-size: 0.95rem;
            letter-spacing: 0.01em;
            cursor: pointer;
            transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
            box-shadow: 0 10px 22px rgba(11, 143, 119, 0.28);
        }
        button:hover {
            transform: translate3d(0, -1.5px, 0);
            opacity: 0.95;
        }
        button:active {
            transform: translate3d(0, 0, 0);
        }
        .alert {
            padding: 11px 13px;
            border-radius: 10px;
            margin-bottom: 16px;
            font-size: 0.86rem;
            font-weight: 600;
            line-height: 1.45;
        }
        .alert-err { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        .alert-ok { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
        .forgot-row {
            margin-top: 18px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
        }
        .forgot-link {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: #076c5a;
            text-decoration: none;
            font-size: 0.86rem;
            font-weight: 700;
            transition: color 0.18s ease, transform 0.18s ease;
        }
        .forgot-link:hover {
            color: #0284c7;
            transform: translate3d(0, -1px, 0);
        }
        .copyright {
            margin: 14px 0 0;
            font-size: 0.76rem;
            color: #64748b;
            text-align: center;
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
                    <span class="brand-tag">Enterprise Admin Console</span>
                </div>
            </div>
            <span class="security-badge"><span class="security-dot"></span>2FA Ready</span>
        </div>
        <h1>Senchola JSP Admin Portal</h1>
        <p class="crest-sub">Spring Security protected back-office portal for CMS pages, consultations, refunds, and cookie logs.</p>
    </div>

    <div class="card-body">
        <c:if test="${param.error != null}">
            <div class="alert alert-err">Invalid administrator username or password.</div>
        </c:if>
        <c:if test="${param.expired != null}">
            <div class="alert alert-err">Your security session expired or refreshed. Please sign in again.</div>
        </c:if>
        <c:if test="${param.logout != null}">
            <div class="alert alert-ok">You have been signed out safely.</div>
        </c:if>
        <c:if test="${param.reset != null}">
            <div class="alert alert-ok">Password reset complete after 2-Step Gmail OTP verification. Sign in with your new password.</div>
        </c:if>

        <form method="post" action="${pageContext.request.contextPath}/jsp/login">
            <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
            <label for="username">Username</label>
            <input id="username" name="username" type="text" required autocomplete="username" placeholder="Enter admin username" />
            <label for="password">Password</label>
            <input id="password" name="password" type="password" required autocomplete="current-password" placeholder="Enter password" />
            <button type="submit">Sign In to Dashboard</button>
        </form>

        <div class="forgot-row">
            <a class="forgot-link" href="${pageContext.request.contextPath}/jsp/forgot-password">Forgot Password? (2-Step Gmail Verification)</a>
        </div>
        <p class="copyright">
            Copyright &copy; 2026 Senchola Technology Solutions. All rights reserved.
        </p>
    </div>
</div>
</body>
</html>
