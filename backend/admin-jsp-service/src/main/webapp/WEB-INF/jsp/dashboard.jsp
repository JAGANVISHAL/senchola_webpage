<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/png" href="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" />
    <link rel="shortcut icon" type="image/png" href="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" />
    <title>Admin Dashboard | Senchola Technology Solutions (JSP)</title>
    <style>
        :root {
            --ink: #0b1620;
            --ink-soft: #475569;
            --surface: #f1f5f9;
            --card: #ffffff;
            --teal: #0b8f77;
            --teal-deep: #076c5a;
            --teal-bright: #14b89a;
            --border: #d5e0ea;
        }
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { font-family: 'Segoe UI', Arial, sans-serif; background: var(--surface); color: #1e293b; margin: 0; line-height: 1.45; }
        html::-webkit-scrollbar, .sheet-scroll::-webkit-scrollbar, .table-scroll::-webkit-scrollbar { width: 10px; height: 9px; }
        html::-webkit-scrollbar-track, .sheet-scroll::-webkit-scrollbar-track, .table-scroll::-webkit-scrollbar-track { background: #ecf6f3; border-radius: 9999px; }
        html::-webkit-scrollbar-thumb, .sheet-scroll::-webkit-scrollbar-thumb, .table-scroll::-webkit-scrollbar-thumb { background: linear-gradient(180deg, #076c5a, #0b8f77, #14b89a); border-radius: 9999px; border: 2px solid transparent; background-clip: content-box; }
        html::-webkit-scrollbar-thumb:hover, .sheet-scroll::-webkit-scrollbar-thumb:hover, .table-scroll::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #0b8f77, #14b89a, #2dd4bf); background-clip: content-box; }

        header { position: relative; background: linear-gradient(135deg, #06131f 0%, #0b2437 62%, #0e2e44 100%); color: #ffffff; padding: 16px 28px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; border-bottom: 2px solid #0b8f77; }
        header::after { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, rgba(16,185,129,0.2), #22d3ee 45%, #10b981 75%, transparent); pointer-events: none; }
        .brand-identity { display: flex; align-items: center; gap: 14px; }
        .brand-mark { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(145deg, #0c273a, #06131f); border: 1px solid rgba(94, 234, 212, 0.42); display: grid; place-items: center; flex-shrink: 0; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 8px 18px rgba(3, 12, 22, 0.35); }
        .brand-wrap { display: flex; flex-direction: column; gap: 2px; }
        .brand-eyebrow { display: inline-flex; align-items: center; gap: 6px; font-size: 0.68rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.14em; color: #5eead4; }
        .brand-live-dot { width: 7px; height: 7px; border-radius: 9999px; background: #34d399; display: inline-block; }
        header h1 { margin: 0; font-size: 1.24rem; font-weight: 800; color: #f8fafc; letter-spacing: -0.015em; }
        .brand-sub { font-size: 0.78rem; color: #94a3b8; }
        .header-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

        .section-nav { position: sticky; top: 0; z-index: 80; background: #ffffff; border-bottom: 1px solid #cbd5e1; padding: 10px 24px; display: flex; align-items: center; gap: 8px; overflow-x: auto; box-shadow: 0 4px 16px rgba(11, 22, 32, 0.06); }
        .nav-pill { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 9999px; font-size: 0.8rem; font-weight: 700; color: #0f172a; background: #f1f5f9; border: 1px solid #cbd5e1; text-decoration: none; white-space: nowrap; transition: transform 0.16s ease, background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease; }
        .nav-pill:hover { background: linear-gradient(135deg, #0b8f77, #0284c7); color: #ffffff; border-color: transparent; transform: translate3d(0, -1px, 0); }
        .nav-pill .nav-count { background: #ffffff; color: #076c5a; padding: 1px 7px; border-radius: 9999px; font-size: 0.72rem; font-weight: 800; }
        .nav-pill:hover .nav-count { background: #052e27; color: #5eead4; }

        .wrap { max-width: 1340px; margin: 0 auto; padding: 26px 20px 44px; }

        .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 16px; border-radius: 9999px; font-weight: 700; font-size: 0.84rem; text-decoration: none; border: 0; cursor: pointer; transition: transform 0.12s ease, background 0.15s ease; }
        .btn:active { transform: scale(0.98); }
        .btn-teal { background: #0b8f77; color: #ffffff; }
        .btn-teal:hover { background: #076c5a; }
        .btn-danger { background: #dc2626; color: #ffffff; }
        .btn-danger:hover { background: #b91c1c; }
        .btn-outline { background: transparent; color: #e2e8f0; border: 1px solid #475569; }
        .btn-outline:hover { background: rgba(255,255,255,0.08); }
        .btn-sm { padding: 6px 12px; font-size: 0.78rem; }
        .btn-ghost { background: #f8fafc; color: #0f172a; border: 1px solid #cbd5e1; }
        .btn-ghost:hover { background: #e2e8f0; }

        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(168px, 1fr)); gap: 14px; margin-bottom: 28px; }
        .stat-card { display: block; text-decoration: none; background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); border: 1px solid #dbe4ee; border-top: 3px solid #0b8f77; border-radius: 14px; padding: 16px 18px; box-shadow: 0 6px 16px rgba(15, 23, 42, 0.05); transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.18s ease; }
        .stat-card:hover { transform: translate3d(0, -3px, 0); border-color: #14b89a; }
        .stat-num { font-size: 1.85rem; font-weight: 900; color: #076c5a; line-height: 1.1; }
        .stat-label { font-size: 0.82rem; font-weight: 600; color: #475569; margin-top: 5px; }

        /* Elevated Admin Section Architecture */
        .admin-section {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 16px;
            box-shadow: 0 12px 30px -12px rgba(11, 22, 32, 0.13), 0 2px 6px rgba(11, 22, 32, 0.05);
            margin-bottom: 34px;
            overflow: hidden;
            scroll-margin-top: 66px;
        }
        .admin-section--teal { border-top: 4px solid #0b8f77; }
        .admin-section--amber { border-top: 4px solid #d97706; }
        .admin-section--indigo { border-top: 4px solid #4f46e5; }
        .admin-section--sky { border-top: 4px solid #0284c7; }
        .admin-section--slate { border-top: 4px solid #334155; }

        .section-banner {
            background: linear-gradient(135deg, #f0fdfa 0%, #f8fafc 60%, #ffffff 100%);
            border-bottom: 2px solid #cbd5e1;
            padding: 18px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 14px;
        }
        .section-banner-left { display: flex; flex-direction: column; gap: 4px; }
        .section-eyebrow-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .section-eyebrow {
            display: inline-flex;
            align-items: center;
            padding: 3px 10px;
            border-radius: 9999px;
            font-size: 0.7rem;
            font-weight: 800;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            background: #076c5a;
            color: #ffffff;
        }
        .eyebrow-amber { background: #b45309; }
        .eyebrow-indigo { background: #4338ca; }
        .eyebrow-sky { background: #0369a1; }
        .eyebrow-slate { background: #334155; }
        .section-badge {
            display: inline-flex;
            align-items: center;
            padding: 3px 10px;
            border-radius: 9999px;
            font-size: 0.74rem;
            font-weight: 800;
            background: #e2e8f0;
            color: #0f172a;
        }
        .section-badge--live { background: #dcfce7; color: #166534; }
        .section-title {
            margin: 2px 0 0;
            font-size: 1.38rem;
            font-weight: 900;
            color: var(--ink);
            letter-spacing: -0.015em;
        }
        .section-subtitle { margin: 0; font-size: 0.85rem; color: #475569; font-weight: 500; }
        .section-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .section-body { padding: 20px 24px 24px; }

        /* Per-Section Filter Bar */
        .filter-bar {
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 12px;
            padding: 12px 14px;
            margin-bottom: 16px;
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            align-items: flex-end;
        }
        .filter-field { display: flex; flex-direction: column; gap: 4px; flex: 1 1 165px; min-width: 145px; }
        .filter-field--search { flex: 2 1 240px; min-width: 210px; }
        .filter-field--date { flex: 0 1 145px; min-width: 135px; }
        .filter-field label { font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; }
        .filter-field input, .filter-field select { width: 100%; height: 36px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 6px 10px; font-size: 0.84rem; background: #ffffff; color: #0f172a; }
        .filter-field input:focus, .filter-field select:focus { outline: none; border-color: #0b8f77; box-shadow: 0 0 0 3px rgba(11, 143, 119, 0.14); }
        .filter-meta { display: flex; align-items: center; gap: 8px; margin-left: auto; padding-bottom: 1px; }
        .filter-count { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 6px 12px; border-radius: 9999px; font-size: 0.78rem; font-weight: 800; white-space: nowrap; }

        .table-scroll { overflow-x: auto; max-height: 520px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff; }
        table { width: 100%; border-collapse: collapse; font-size: 0.87rem; }
        th, td { text-align: left; padding: 11px 12px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
        th { background: #f1f5f9; color: #1e293b; font-weight: 800; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.03em; position: sticky; top: 0; z-index: 2; border-bottom: 2px solid #cbd5e1; }
        tbody tr:hover { background: #f8fafc; }

        .status-pill { display: inline-block; padding: 3px 9px; border-radius: 9999px; font-size: 0.74rem; font-weight: 800; background: #e2e8f0; color: #1e293b; }
        .status-pill--new { background: #dbeafe; color: #1e40af; }
        .status-pill--ok { background: #dcfce7; color: #166534; }
        .status-pill--warn { background: #fef3c7; color: #92400e; }
        .status-pill--bad { background: #fee2e2; color: #991b1b; }

        .file-cell { display: flex; flex-direction: column; gap: 6px; min-width: 150px; }
        .file-name { font-weight: 600; color: #0f172a; word-break: break-word; font-size: 0.84rem; }
        .file-actions { display: flex; flex-wrap: wrap; gap: 6px; }
        .muted { color: #94a3b8; font-size: 0.82rem; }
        .mail-strip { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding: 11px 15px; border-radius: 10px; margin-bottom: 14px; font-size: 0.86rem; }
        .mail-strip-ok { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
        .mail-strip-warn { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; }
        .mail-strip-info { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e3a8a; }

        .sheet-wrap { margin-top: 22px; border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden; background: #ffffff; }
        .sheet-toolbar { background: #f1f5f9; border-bottom: 1px solid #cbd5e1; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
        .sheet-title { font-weight: 800; font-size: 0.92rem; color: #0f172a; }
        .sheet-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .sheet-scroll { overflow-x: auto; max-height: 360px; }
        .excel-table { width: 100%; border-collapse: collapse; font-size: 0.82rem; font-family: 'Consolas', 'Segoe UI', sans-serif; }
        .excel-table th, .excel-table td { border: 1px solid #cbd5e1; padding: 7px 10px; vertical-align: top; }
        .excel-table thead th { background: #0b8f77; color: #ffffff; font-weight: 700; position: sticky; top: 0; white-space: nowrap; }
        .excel-table .row-num { background: #f8fafc; color: #64748b; text-align: center; font-weight: 700; width: 34px; }
        .sheet-toast { font-size: 0.8rem; color: #065f46; font-weight: 700; display: none; }

        .subcard-box { margin-bottom: 20px; padding: 18px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; }
        .subcard-title { margin: 0 0 12px; font-size: 0.96rem; font-weight: 800; color: #0b1620; }

        .pdf-modal-backdrop { position: fixed; inset: 0; z-index: 999; background: rgba(15, 23, 42, 0.72); display: none; align-items: center; justify-content: center; padding: 20px; }
        .pdf-modal-backdrop.is-open { display: flex; }
        .pdf-modal { width: min(1040px, 96vw); height: min(88vh, 860px); background: #ffffff; border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35); }
        .pdf-modal-header { background: #0b1620; color: #ffffff; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .pdf-modal-title { font-weight: 800; font-size: 0.98rem; color: #5eead4; word-break: break-word; }
        .pdf-modal-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
        .pdf-modal-frame { flex: 1; width: 100%; border: 0; background: #1e293b; }

        .alert { padding: 12px 16px; border-radius: 10px; margin-bottom: 18px; font-size: 0.9rem; font-weight: 600; }
        .alert-warn { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
        .alert-ok { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
        .alert-err { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        .ajax-floating-toast {
            position: fixed; top: 18px; right: 20px; z-index: 1200; max-width: min(460px, calc(100vw - 32px));
            padding: 12px 18px; border-radius: 12px; font-size: 0.88rem; font-weight: 700;
            box-shadow: 0 14px 32px rgba(15, 23, 42, 0.22); display: none;
        }
        .ajax-floating-toast.is-ok { display: block; background: #065f46; color: #ecfdf5; border: 1px solid #10b981; }
        .ajax-floating-toast.is-err { display: block; background: #991b1b; color: #fef2f2; border: 1px solid #f87171; }
        .inline-form { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        input, select, textarea { padding: 6px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; font-size: 0.85rem; max-width: 100%; box-sizing: border-box; }
        .cms-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        @media (max-width: 720px) { .cms-grid { grid-template-columns: 1fr; } }
        @media (max-width: 640px) {
            header { padding: 14px 16px; }
            header h1 { font-size: 1.05rem; }
            .section-nav { padding: 8px 12px; }
            .wrap { padding: 16px 12px; }
            .section-banner { padding: 14px 16px; }
            .section-title { font-size: 1.15rem; }
            .section-body { padding: 14px 14px 18px; }
        }
    </style>
</head>
<body>
<header>
    <div class="brand-identity">
        <div class="brand-mark">
            <img src="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" alt="Senchola Logo" width="24" height="24" style="display:block; object-fit:contain; filter:brightness(1.26) saturate(1.12);" />
        </div>
        <div class="brand-wrap">
            <span class="brand-eyebrow"><span class="brand-live-dot"></span>SENCHOLA ENTERPRISE</span>
            <h1>Senchola Java Full Stack · Admin JSP Portal</h1>
            <span class="brand-sub">Unified Operations Console · Book Consultation Mail Active · Job Application Mail Disabled</span>
        </div>
    </div>
    <div class="header-actions">
        <form method="post" action="${pageContext.request.contextPath}/jsp/logout" style="margin:0;">
            <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
            <button type="submit" class="btn btn-teal">Sign Out</button>
        </form>
    </div>
</header>

<nav class="section-nav" aria-label="Admin Portal Sections">
    <a class="nav-pill" href="#sec-refunds">Refund Tickets <span class="nav-count" id="refundNavCount"><c:out value="${inquirySummary.counts.refundRequests}" /></span></a>
    <a class="nav-pill" href="#sec-consultations">Consultations <span class="nav-count" id="consultNavCount"><c:out value="${inquirySummary.counts.consultations}" /></span></a>
    <a class="nav-pill" href="#sec-job-apps">Job Applications <span class="nav-count" id="jobAppNavCount"><c:out value="${inquirySummary.counts.jobApplications}" /></span></a>
    <a class="nav-pill" href="#sec-job-openings">Job Openings <span class="nav-count" id="openingNavCount"><c:out value="${contentStats.jobs}" /></span></a>
</nav>

<div id="ajaxFloatingToast" class="ajax-floating-toast" role="status" aria-live="polite"></div>

<div class="wrap">
    <div id="ajaxStatusAlert" class="alert" style="display:none;" role="status" aria-live="polite"></div>
    <c:if test="${not empty flashMessage}">
        <div class="alert alert-ok js-server-flash"><c:out value="${flashMessage}" /></div>
    </c:if>
    <c:if test="${not empty flashError}">
        <div class="alert alert-err js-server-flash"><c:out value="${flashError}" /></div>
    </c:if>
    <c:forEach items="${warnings}" var="w">
        <div class="alert alert-warn"><c:out value="${w}" /></div>
    </c:forEach>

    <div class="stats">
        <a class="stat-card" href="#sec-consultations">
            <div class="stat-num" id="consultKpiCount"><c:out value="${inquirySummary.counts.consultations}" /></div>
            <div class="stat-label">Consultations</div>
        </a>
        <a class="stat-card" href="#sec-job-apps">
            <div class="stat-num" id="jobAppKpiCount"><c:out value="${inquirySummary.counts.jobApplications}" /></div>
            <div class="stat-label">Job Applications</div>
        </a>
        <a class="stat-card" href="#sec-refunds">
            <div class="stat-num" id="refundKpiCount"><c:out value="${inquirySummary.counts.refundRequests}" /></div>
            <div class="stat-label">Refund Tickets</div>
        </a>
        <a class="stat-card" href="#sec-job-openings">
            <div class="stat-num" id="openingKpiCount"><c:out value="${contentStats.jobs}" /></div>
            <div class="stat-label">Job Openings</div>
        </a>
    </div>

    <!-- SECTION 1: REFUND & CANCELLATION TICKETS -->
    <section id="sec-refunds" class="admin-section admin-section--amber">
        <div class="section-banner">
            <div class="section-banner-left">
                <div class="section-eyebrow-row">
                    <span class="section-eyebrow eyebrow-amber">Section 01 · Finance &amp; Billing</span>
                    <span class="section-badge"><c:out value="${inquirySummary.counts.refundRequests}" /> Total</span>
                </div>
                <h2 class="section-title">Refund &amp; Cancellation Tickets</h2>
                <p class="section-subtitle">Track, filter, and resolve billing refund/cancellation requests logged by clients.</p>
            </div>
        </div>
        <div class="section-body">
            <div class="filter-bar" id="refundFilterBar">
                <div class="filter-field filter-field--search">
                    <label for="refundSearchInput">Search Tickets</label>
                    <input type="search" id="refundSearchInput" placeholder="Ticket ID, client name, email, invoice, reason..." />
                </div>
                <div class="filter-field">
                    <label for="refundEngagementFilter">Engagement Type</label>
                    <select id="refundEngagementFilter">
                        <option value="">All Engagements</option>
                    </select>
                </div>
                <div class="filter-field">
                    <label for="refundStatusFilter">Status</label>
                    <select id="refundStatusFilter">
                        <option value="">All Statuses</option>
                        <option value="PENDING_REVIEW">PENDING_REVIEW</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="PROCESSED">PROCESSED</option>
                        <option value="REJECTED">REJECTED</option>
                    </select>
                </div>
                <div class="filter-meta">
                    <span id="refundCountPill" class="filter-count">Showing 0</span>
                    <button type="button" id="refundResetBtn" class="btn btn-ghost btn-sm">Reset</button>
                </div>
            </div>

            <div class="table-scroll">
                <table id="refundMainTable">
                    <thead>
                    <tr>
                        <th>Ticket ID</th>
                        <th>Client</th>
                        <th>Invoice</th>
                        <th>Engagement</th>
                        <th>Submitted Date &amp; Time</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Update</th>
                    </tr>
                    </thead>
                    <tbody>
                    <c:forEach items="${inquirySummary.refundRequests}" var="rr">
                        <tr class="js-refund-row"
                            data-status="<c:out value='${rr.status}' />"
                            data-engagement="<c:out value='${rr.engagementType}' />">
                            <td><strong><c:out value="${rr.ticketId}" /></strong></td>
                            <td><c:out value="${rr.clientName}" /><br /><small><c:out value="${rr.email}" /></small></td>
                            <td><c:out value="${rr.invoiceNumber}" /></td>
                            <td><c:out value="${rr.engagementType}" /></td>
                            <td><small><c:out value="${rr.createdAtFormatted}" /></small></td>
                            <td><c:out value="${rr.reason}" /></td>
                            <td><span class="status-pill"><c:out value="${rr.status}" /></span></td>
                            <td>
                                <form class="inline-form" method="post" action="${pageContext.request.contextPath}/jsp/admin/refunds/status">
                                    <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                                    <input type="hidden" name="ticketId" value="<c:out value='${rr.ticketId}' />" />
                                    <select name="status">
                                        <option value="PENDING_REVIEW" ${rr.status == 'PENDING_REVIEW' ? 'selected' : ''}>PENDING_REVIEW</option>
                                        <option value="APPROVED" ${rr.status == 'APPROVED' ? 'selected' : ''}>APPROVED</option>
                                        <option value="PROCESSED" ${rr.status == 'PROCESSED' ? 'selected' : ''}>PROCESSED</option>
                                        <option value="REJECTED" ${rr.status == 'REJECTED' ? 'selected' : ''}>REJECTED</option>
                                    </select>
                                    <input type="text" name="resolutionNotes" placeholder="Finance notes" value="<c:out value='${rr.resolutionNotes}' />" />
                                    <button type="submit" class="btn btn-teal btn-sm">Save</button>
                                </form>
                            </td>
                        </tr>
                    </c:forEach>
                    <c:if test="${empty inquirySummary.refundRequests}">
                        <tr><td colspan="8">No refund tickets logged yet.</td></tr>
                    </c:if>
                    <tr id="refundNoMatchRow" style="display:none;"><td colspan="8">No refund tickets match the selected filters.</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    </section>

    <!-- SECTION 2: CONSULTATION REQUESTS (BOOK FREE CONSULTATION) -->
    <section id="sec-consultations" class="admin-section admin-section--teal">
        <div class="section-banner">
            <div class="section-banner-left">
                <div class="section-eyebrow-row">
                    <span class="section-eyebrow">Section 02 · Client Leads</span>
                    <span class="section-badge section-badge--live">Mail Enabled (Book Free Consultation Only)</span>
                    <span class="section-badge" id="consultSectionCountBadge"><c:out value="${inquirySummary.counts.consultations}" /> Total</span>
                </div>
                <h2 class="section-title">Consultation Requests</h2>
                <p class="section-subtitle">Leads submitted via "Book Free Consultation" — emailed instantly, saved to MySQL, and exportable to Sheets.</p>
            </div>
            <div class="section-actions">
                <c:if test="${not empty inquirySummary.consultations}">
                    <form id="delete-selected-consultations-form" method="post" action="${pageContext.request.contextPath}/jsp/admin/consultations/delete-selected" style="margin:0;">
                        <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                        <div id="deleteConsultHiddenFields"></div>
                        <button type="submit" class="btn btn-danger btn-sm">Delete Selected</button>
                    </form>
                </c:if>
            </div>
        </div>
        <div class="section-body">
            <c:if test="${not empty inquirySummary.mailStatus}">
                <c:choose>
                    <c:when test="${inquirySummary.mailStatus.configured}">
                        <div class="mail-strip mail-strip-ok">
                            <span><strong>Gmail Notifications Active (Book Free Consultation Only):</strong> Consultation leads &amp; attachments are sent to <strong><c:out value="${inquirySummary.mailStatus.recipient}" /></strong>.</span>
                        </div>
                    </c:when>
                    <c:otherwise>
                        <div class="mail-strip mail-strip-warn">
                            <span><strong>Gmail Delivery Pending Setup:</strong> Set <code>GMAIL_USER</code>, <code>GMAIL_APP_PASSWORD</code>, and <code>SENCHOLA_MAIL_TO</code> in <code>.env</code> and restart <code>inquiry-service</code> to email consultation details (currently targeted to <code><c:out value="${inquirySummary.mailStatus.recipient}" /></code>).</span>
                        </div>
                    </c:otherwise>
                </c:choose>
            </c:if>

            <div class="filter-bar" id="consultFilterBar">
                <div class="filter-field filter-field--search">
                    <label for="consultSearchInput">Search Consultations</label>
                    <input type="search" id="consultSearchInput" placeholder="Ref ID, client name, email, phone, project brief..." />
                </div>
                <div class="filter-field">
                    <label for="consultStatusFilter">Status</label>
                    <select id="consultStatusFilter">
                        <option value="">All Statuses</option>
                        <option value="NEW">NEW</option>
                        <option value="IN_REVIEW">IN_REVIEW</option>
                        <option value="CONTACTED">CONTACTED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                </div>
                <div class="filter-field">
                    <label for="consultAttachmentFilter">Attachment</label>
                    <select id="consultAttachmentFilter">
                        <option value="">All</option>
                        <option value="yes">With Attachment</option>
                        <option value="no">No Attachment</option>
                    </select>
                </div>
                <div class="filter-field filter-field--date">
                    <label for="consultDateFrom">From Date</label>
                    <input type="date" id="consultDateFrom" />
                </div>
                <div class="filter-field filter-field--date">
                    <label for="consultDateTo">To Date</label>
                    <input type="date" id="consultDateTo" />
                </div>
                <div class="filter-meta">
                    <span id="consultCountPill" class="filter-count">Showing 0</span>
                    <button type="button" id="consultResetBtn" class="btn btn-ghost btn-sm">Reset</button>
                </div>
            </div>

            <div class="table-scroll">
                <table id="consultMainTable">
                    <thead>
                    <tr>
                        <th style="white-space:nowrap;">
                            <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
                                <input type="checkbox" id="selectAllConsultations" /> Select All
                            </label>
                        </th>
                        <th>Ref</th>
                        <th>Client</th>
                        <th>Phone</th>
                        <th>Submitted Date &amp; Time</th>
                        <th>Project Brief</th>
                        <th>Attachment</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                    </thead>
                    <tbody>
                    <c:forEach items="${inquirySummary.consultations}" var="cItem">
                        <tr class="js-consult-row"
                            data-ref="<c:out value='${cItem.referenceId}' />"
                            data-status="<c:out value='${cItem.status}' />"
                            data-has-file="${cItem.hasAttachment ? 'yes' : 'no'}"
                            data-date-iso="<c:out value='${cItem.createdDateIso}' />">
                            <td style="text-align:center;">
                                <input type="checkbox" class="js-consult-cb" value="<c:out value='${cItem.id}' />" aria-label="Select consultation ${cItem.referenceId}" />
                            </td>
                            <td><strong><c:out value="${cItem.referenceId}" /></strong></td>
                            <td><c:out value="${cItem.name}" /><br /><small><c:out value="${cItem.email}" /></small></td>
                            <td><c:out value="${cItem.phone}" /></td>
                            <td><small><c:out value="${cItem.createdAtFormatted}" /></small></td>
                            <td><c:out value="${cItem.projectBrief}" /></td>
                            <td>
                                <c:choose>
                                    <c:when test="${cItem.hasAttachment}">
                                        <div class="file-cell">
                                            <span class="file-name"><c:out value="${cItem.attachmentOriginalName}" /></span>
                                            <div class="file-actions">
                                                <button
                                                    type="button"
                                                    class="btn btn-teal btn-sm js-doc-preview"
                                                    data-preview-url="${pageContext.request.contextPath}/jsp/admin/consultations/${cItem.id}/attachment"
                                                    data-download-url="${pageContext.request.contextPath}/jsp/admin/consultations/${cItem.id}/attachment?download=true"
                                                    data-filename="<c:out value='${cItem.attachmentOriginalName}' />"
                                                >View PDF / File</button>
                                            </div>
                                        </div>
                                    </c:when>
                                    <c:otherwise>
                                        <span class="muted">None</span>
                                    </c:otherwise>
                                </c:choose>
                            </td>
                            <td><span class="status-pill status-pill--new"><c:out value="${cItem.status}" /></span></td>
                            <td>
                                <form class="inline-form" method="post" action="${pageContext.request.contextPath}/jsp/admin/consultations/status">
                                    <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                                    <input type="hidden" name="id" value="<c:out value='${cItem.id}' />" />
                                    <select name="status">
                                        <option value="NEW" ${cItem.status == 'NEW' ? 'selected' : ''}>NEW</option>
                                        <option value="IN_REVIEW" ${cItem.status == 'IN_REVIEW' ? 'selected' : ''}>IN_REVIEW</option>
                                        <option value="CONTACTED" ${cItem.status == 'CONTACTED' ? 'selected' : ''}>CONTACTED</option>
                                        <option value="ARCHIVED" ${cItem.status == 'ARCHIVED' ? 'selected' : ''}>ARCHIVED</option>
                                    </select>
                                    <button type="submit" class="btn btn-teal btn-sm">Update</button>
                                </form>
                            </td>
                        </tr>
                    </c:forEach>
                    <c:if test="${empty inquirySummary.consultations}">
                        <tr><td colspan="9">No consultation requests yet.</td></tr>
                    </c:if>
                    <tr id="consultNoMatchRow" style="display:none;"><td colspan="9">No consultation requests match the active filters.</td></tr>
                    </tbody>
                </table>
            </div>
            <c:if test="${not empty inquirySummary.consultations}">
                <div id="consultBottomDeleteBar" style="margin-top:12px; display:flex; justify-content:flex-end;">
                    <button type="submit" form="delete-selected-consultations-form" class="btn btn-danger btn-sm">Delete Selected Consultations</button>
                </div>
            </c:if>

            <div class="sheet-wrap">
                <div class="sheet-toolbar">
                    <span class="sheet-title">Consultation Sheet (Excel Format Preview)</span>
                    <div class="sheet-actions">
                        <a class="btn btn-teal btn-sm" href="${pageContext.request.contextPath}/jsp/admin/consultations/export?format=xlsx">Download Excel (.xlsx)</a>
                        <a class="btn btn-ghost btn-sm" href="${pageContext.request.contextPath}/jsp/admin/consultations/export?format=csv">Download CSV</a>
                        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${pageContext.request.contextPath}/jsp/admin/consultations/sheet-view">Google Sheet View</a>
                    </div>
                </div>
                <div class="sheet-scroll">
                    <table class="excel-table" id="consultationExcelTable">
                        <thead>
                        <tr>
                            <th class="row-num">#</th>
                            <th>Ref ID</th>
                            <th>Client Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Submitted Date &amp; Time</th>
                            <th>Project Brief</th>
                            <th>Attachment</th>
                            <th>Status</th>
                        </tr>
                        </thead>
                        <tbody>
                        <c:forEach items="${inquirySummary.consultations}" var="cItem" varStatus="st">
                            <tr class="js-consult-sheet-row"
                                data-ref="<c:out value='${cItem.referenceId}' />">
                                <td class="row-num"><c:out value="${st.count}" /></td>
                                <td><c:out value="${cItem.referenceId}" /></td>
                                <td><c:out value="${cItem.name}" /></td>
                                <td><c:out value="${cItem.email}" /></td>
                                <td><c:out value="${cItem.phone}" /></td>
                                <td><c:out value="${cItem.createdAtFormatted}" /></td>
                                <td><c:out value="${cItem.projectBrief}" /></td>
                                <td><c:out value="${empty cItem.attachmentOriginalName ? 'None' : cItem.attachmentOriginalName}" /></td>
                                <td><c:out value="${cItem.status}" /></td>
                            </tr>
                        </c:forEach>
                        <c:if test="${empty inquirySummary.consultations}">
                            <tr class="js-empty-placeholder"><td class="row-num">1</td><td colspan="8">No consultation records yet.</td></tr>
                        </c:if>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 3: JOB APPLICATIONS (CANDIDATES) -->
    <section id="sec-job-apps" class="admin-section admin-section--teal">
        <div class="section-banner">
            <div class="section-banner-left">
                <div class="section-eyebrow-row">
                    <span class="section-eyebrow">Section 03 · Recruitment Pipeline</span>
                    <span class="section-badge">No Email Mode (Saved in DB + Candidate Sheet)</span>
                    <span class="section-badge" id="jobAppSectionCountBadge"><c:out value="${inquirySummary.counts.jobApplications}" /> Total</span>
                </div>
                <h2 class="section-title">Job Applications (Candidates)</h2>
                <p class="section-subtitle">Filter applicants by role, degree/college, experience, resume status, or review stage without triggering email alerts.</p>
            </div>
            <div class="section-actions">
                <c:if test="${not empty inquirySummary.jobApplications}">
                    <form id="delete-selected-jobapps-form" method="post" action="${pageContext.request.contextPath}/jsp/admin/job-applications/delete-selected" style="margin:0;">
                        <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                        <div id="deleteJobAppsHiddenFields"></div>
                        <button type="submit" class="btn btn-danger btn-sm">Delete Selected</button>
                    </form>
                </c:if>
            </div>
        </div>
        <div class="section-body">
            <div class="mail-strip mail-strip-info">
                <span><strong>Candidate Email Alerts Disabled:</strong> Job Applications do not send emails (only Book Free Consultation sends email). All resumes &amp; applicant profiles are stored securely in MySQL &amp; candidate sheets below.</span>
            </div>
            <c:if test="${not empty inquirySummary.sheetsStatus}">
                <c:choose>
                    <c:when test="${inquirySummary.sheetsStatus.webhookConfigured}">
                        <div class="mail-strip mail-strip-ok">
                            <span><strong>Google Sheets Auto-Sync Active:</strong> Candidate applications sync to <strong><c:out value="${inquirySummary.sheetsStatus.sheetName}" /></strong>.</span>
                        </div>
                    </c:when>
                </c:choose>
            </c:if>

            <div class="filter-bar" id="jobAppFilterBar">
                <div class="filter-field filter-field--search">
                    <label for="jobAppSearchInput">Search Candidates</label>
                    <input type="search" id="jobAppSearchInput" placeholder="App Ref, name, email, phone, degree, college..." />
                </div>
                <div class="filter-field">
                    <label for="jobAppRoleFilter">Position / Role</label>
                    <select id="jobAppRoleFilter">
                        <option value="">All Roles</option>
                    </select>
                </div>
                <div class="filter-field">
                    <label for="jobAppExpFilter">Experience</label>
                    <select id="jobAppExpFilter">
                        <option value="">All Experience</option>
                    </select>
                </div>
                <div class="filter-field">
                    <label for="jobAppStatusFilter">Stage / Status</label>
                    <select id="jobAppStatusFilter">
                        <option value="">All Statuses</option>
                        <option value="RECEIVED">RECEIVED</option>
                        <option value="REVIEWING">REVIEWING</option>
                        <option value="SHORTLISTED">SHORTLISTED</option>
                        <option value="HIRED">HIRED</option>
                        <option value="REJECTED">REJECTED</option>
                    </select>
                </div>
                <div class="filter-field">
                    <label for="jobAppResumeFilter">Resume</label>
                    <select id="jobAppResumeFilter">
                        <option value="">All</option>
                        <option value="yes">With Resume</option>
                        <option value="no">No Resume</option>
                    </select>
                </div>
                <div class="filter-field filter-field--date">
                    <label for="jobAppDateFrom">From Date</label>
                    <input type="date" id="jobAppDateFrom" />
                </div>
                <div class="filter-field filter-field--date">
                    <label for="jobAppDateTo">To Date</label>
                    <input type="date" id="jobAppDateTo" />
                </div>
                <div class="filter-meta">
                    <span id="jobAppCountPill" class="filter-count">Showing 0</span>
                    <button type="button" id="jobAppResetBtn" class="btn btn-ghost btn-sm">Reset</button>
                </div>
            </div>

            <div class="table-scroll">
                <table id="jobAppMainTable">
                    <thead>
                    <tr>
                        <th style="white-space:nowrap;">
                            <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
                                <input type="checkbox" id="selectAllJobApplications" /> Select All
                            </label>
                        </th>
                        <th>Reference</th>
                        <th>Position</th>
                        <th>Applicant</th>
                        <th>Education &amp; Experience</th>
                        <th>Submitted Date &amp; Time</th>
                        <th>Resume</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                    </thead>
                    <tbody>
                    <c:forEach items="${inquirySummary.jobApplications}" var="appItem">
                        <tr class="js-jobapp-row"
                            data-ref="<c:out value='${appItem.applicationRef}' />"
                            data-role="<c:out value='${appItem.jobTitle}' />"
                            data-exp="<c:out value='${appItem.experience}' />"
                            data-status="<c:out value='${appItem.status}' />"
                            data-has-resume="${appItem.hasResume ? 'yes' : 'no'}"
                            data-date-iso="<c:out value='${appItem.createdDateIso}' />">
                            <td style="text-align:center;">
                                <input type="checkbox" class="js-jobapp-cb" value="<c:out value='${appItem.id}' />" aria-label="Select application ${appItem.applicationRef}" />
                            </td>
                            <td><strong><c:out value="${appItem.applicationRef}" /></strong></td>
                            <td><c:out value="${appItem.jobTitle}" /></td>
                            <td><c:out value="${appItem.fullName}" /><br /><small><c:out value="${appItem.email}" /></small><br /><small><c:out value="${appItem.phone}" /></small></td>
                            <td>
                                <small><strong>Degree:</strong> <c:out value="${empty appItem.degree ? '-' : appItem.degree}" /></small><br />
                                <small><strong>College:</strong> <c:out value="${empty appItem.collegeName ? '-' : appItem.collegeName}" /></small><br />
                                <small><strong>Experience:</strong> <c:out value="${empty appItem.experience ? '-' : appItem.experience}" /></small>
                            </td>
                            <td><small><c:out value="${appItem.createdAtFormatted}" /></small></td>
                            <td>
                                <c:choose>
                                    <c:when test="${appItem.hasResume}">
                                        <div class="file-cell">
                                            <span class="file-name"><c:out value="${appItem.resumeOriginalName}" /></span>
                                            <div class="file-actions">
                                                <button
                                                    type="button"
                                                    class="btn btn-teal btn-sm js-doc-preview"
                                                    data-preview-url="${pageContext.request.contextPath}/jsp/admin/job-applications/${appItem.id}/resume"
                                                    data-download-url="${pageContext.request.contextPath}/jsp/admin/job-applications/${appItem.id}/resume?download=true"
                                                    data-filename="<c:out value='${appItem.resumeOriginalName}' />"
                                                >View Resume</button>
                                            </div>
                                        </div>
                                    </c:when>
                                    <c:otherwise>
                                        <span class="muted">None</span>
                                    </c:otherwise>
                                </c:choose>
                            </td>
                            <td><span class="status-pill"><c:out value="${appItem.status}" /></span></td>
                            <td>
                                <form class="inline-form" method="post" action="${pageContext.request.contextPath}/jsp/admin/job-applications/status">
                                    <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                                    <input type="hidden" name="id" value="<c:out value='${appItem.id}' />" />
                                    <select name="status">
                                        <option value="RECEIVED" ${appItem.status == 'RECEIVED' ? 'selected' : ''}>RECEIVED</option>
                                        <option value="REVIEWING" ${appItem.status == 'REVIEWING' ? 'selected' : ''}>REVIEWING</option>
                                        <option value="SHORTLISTED" ${appItem.status == 'SHORTLISTED' ? 'selected' : ''}>SHORTLISTED</option>
                                        <option value="HIRED" ${appItem.status == 'HIRED' ? 'selected' : ''}>HIRED</option>
                                        <option value="REJECTED" ${appItem.status == 'REJECTED' ? 'selected' : ''}>REJECTED</option>
                                    </select>
                                    <button type="submit" class="btn btn-teal btn-sm">Update</button>
                                </form>
                            </td>
                        </tr>
                    </c:forEach>
                    <c:if test="${empty inquirySummary.jobApplications}">
                        <tr><td colspan="9">No job applications submitted yet.</td></tr>
                    </c:if>
                    <tr id="jobAppNoMatchRow" style="display:none;"><td colspan="9">No candidate applications match the active filters.</td></tr>
                    </tbody>
                </table>
            </div>
            <c:if test="${not empty inquirySummary.jobApplications}">
                <div id="jobAppBottomDeleteBar" style="margin-top:12px; display:flex; justify-content:flex-end;">
                    <button type="submit" form="delete-selected-jobapps-form" class="btn btn-danger btn-sm">Delete Selected Applications</button>
                </div>
            </c:if>

            <div class="sheet-wrap">
                <div class="sheet-toolbar">
                    <span class="sheet-title">Candidate Sheet — sechola_candidates (Excel Format Preview)</span>
                    <div class="sheet-actions">
                        <a class="btn btn-teal btn-sm" href="${pageContext.request.contextPath}/jsp/admin/job-applications/export?format=xlsx">Download Excel (.xlsx)</a>
                        <a class="btn btn-ghost btn-sm" href="${pageContext.request.contextPath}/jsp/admin/job-applications/export?format=csv">Download CSV</a>
                        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${pageContext.request.contextPath}/jsp/admin/job-applications/sheet-view">Google Sheet View</a>
                    </div>
                </div>
                <div class="sheet-scroll">
                    <table class="excel-table" id="candidatesExcelTable">
                        <thead>
                        <tr>
                            <th class="row-num">#</th>
                            <th>App Ref</th>
                            <th>Role</th>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Mobile Number</th>
                            <th>Degree</th>
                            <th>College Name</th>
                            <th>Experience</th>
                            <th>Resume File</th>
                            <th>Status</th>
                            <th>Submitted Date &amp; Time</th>
                        </tr>
                        </thead>
                        <tbody>
                        <c:forEach items="${inquirySummary.jobApplications}" var="appItem" varStatus="st">
                            <tr class="js-jobapp-sheet-row"
                                data-ref="<c:out value='${appItem.applicationRef}' />">
                                <td class="row-num"><c:out value="${st.count}" /></td>
                                <td><c:out value="${appItem.applicationRef}" /></td>
                                <td><c:out value="${appItem.jobTitle}" /></td>
                                <td><c:out value="${appItem.fullName}" /></td>
                                <td><c:out value="${appItem.email}" /></td>
                                <td><c:out value="${appItem.phone}" /></td>
                                <td><c:out value="${appItem.degree}" /></td>
                                <td><c:out value="${appItem.collegeName}" /></td>
                                <td><c:out value="${appItem.experience}" /></td>
                                <td><c:out value="${empty appItem.resumeOriginalName ? 'None' : appItem.resumeOriginalName}" /></td>
                                <td><c:out value="${appItem.status}" /></td>
                                <td><c:out value="${appItem.createdAtFormatted}" /></td>
                            </tr>
                        </c:forEach>
                        <c:if test="${empty inquirySummary.jobApplications}">
                            <tr class="js-empty-placeholder"><td class="row-num">1</td><td colspan="11">No candidate records yet.</td></tr>
                        </c:if>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 4: CURRENT JOB OPENINGS -->
    <section id="sec-job-openings" class="admin-section admin-section--indigo">
        <div class="section-banner">
            <div class="section-banner-left">
                <div class="section-eyebrow-row">
                    <span class="section-eyebrow eyebrow-indigo">Section 04 · Careers CMS</span>
                    <span class="section-badge" id="openingSectionCountBadge"><c:out value="${jobs.size()}" /> Total Openings</span>
                </div>
                <h2 class="section-title">Current Job Openings (Add / Edit / Delete)</h2>
                <p class="section-subtitle">Create new positions, filter existing openings by department or visibility, and batch-save inline edits.</p>
            </div>
            <div class="section-actions">
                <c:if test="${not empty jobs}">
                    <form id="save-all-jobs-form" method="post" action="${pageContext.request.contextPath}/jsp/admin/jobs/save-all" style="margin:0;">
                        <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                        <div id="saveAllHiddenFields"></div>
                        <button type="submit" class="btn btn-teal">Save All Changes</button>
                    </form>
                </c:if>
            </div>
        </div>
        <div class="section-body">
            <form method="post" action="${pageContext.request.contextPath}/jsp/admin/jobs" class="subcard-box">
                <h3 class="subcard-title">+ Create New Job Opening</h3>
                <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                <div class="cms-grid">
                    <div>
                        <label>Job Title *</label><br />
                        <input type="text" name="title" required placeholder="e.g. Java Spring Boot Developer" style="width:100%;" />
                    </div>
                    <div>
                        <label>Department *</label><br />
                        <input type="text" name="department" required placeholder="e.g. Engineering" style="width:100%;" />
                    </div>
                    <div>
                        <label>Location *</label><br />
                        <input type="text" name="location" required value="Bangalore / Hybrid" style="width:100%;" />
                    </div>
                    <div>
                        <label>Employment Type *</label><br />
                        <select name="employmentType" style="width:100%;">
                            <option value="Full Time">Full Time</option>
                            <option value="Part Time">Part Time</option>
                            <option value="Internship">Internship</option>
                            <option value="Contract">Contract</option>
                        </select>
                    </div>
                </div>
                <div style="margin-top:12px;">
                    <label>Description</label><br />
                    <textarea name="description" rows="2" placeholder="Role responsibilities, skills, and experience..." style="width:100%;"></textarea>
                </div>
                <div style="margin-top:12px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
                    <label style="display:inline-flex; align-items:center; gap:6px; font-weight:600; font-size:0.86rem;">
                        <input type="checkbox" name="active" value="true" checked /> Active (visible on website)
                    </label>
                    <button type="submit" class="btn btn-teal">Add Job Opening</button>
                </div>
            </form>

            <div class="filter-bar" id="openingFilterBar">
                <div class="filter-field filter-field--search">
                    <label for="openingSearchInput">Search Job Openings</label>
                    <input type="search" id="openingSearchInput" placeholder="ID, role title, department, location, description..." />
                </div>
                <div class="filter-field">
                    <label for="openingDeptFilter">Department</label>
                    <select id="openingDeptFilter">
                        <option value="">All Departments</option>
                    </select>
                </div>
                <div class="filter-field">
                    <label for="openingTypeFilter">Type</label>
                    <select id="openingTypeFilter">
                        <option value="">All Types</option>
                        <option value="Full Time">Full Time</option>
                        <option value="Part Time">Part Time</option>
                        <option value="Internship">Internship</option>
                        <option value="Contract">Contract</option>
                    </select>
                </div>
                <div class="filter-field">
                    <label for="openingVisibleFilter">Visibility</label>
                    <select id="openingVisibleFilter">
                        <option value="">All</option>
                        <option value="active">Active (Visible)</option>
                        <option value="hidden">Hidden</option>
                    </select>
                </div>
                <div class="filter-meta">
                    <span id="openingCountPill" class="filter-count">Showing 0</span>
                    <button type="button" id="openingResetBtn" class="btn btn-ghost btn-sm">Reset</button>
                </div>
            </div>

            <div class="table-scroll">
                <table id="openingMainTable">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Job Title</th>
                        <th>Department</th>
                        <th>Location</th>
                        <th>Type</th>
                        <th>Description</th>
                        <th>Visible</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    <c:forEach items="${jobs}" var="job">
                        <tr class="js-opening-row"
                            data-job-id="<c:out value='${job.id}' />"
                            data-dept="<c:out value='${job.department}' />"
                            data-type="<c:out value='${job.employmentType}' />"
                            data-active="${job.active ? 'active' : 'hidden'}">
                            <td><strong>#<c:out value="${job.id}" /></strong></td>
                            <td>
                                <input type="text" name="title" form="edit-job-${job.id}" required value="<c:out value='${job.title}' />" style="width:100%; min-width:150px;" />
                            </td>
                            <td>
                                <input type="text" name="department" form="edit-job-${job.id}" required value="<c:out value='${job.department}' />" style="width:100%; min-width:110px;" />
                            </td>
                            <td>
                                <input type="text" name="location" form="edit-job-${job.id}" required value="<c:out value='${job.location}' />" style="width:100%; min-width:130px;" />
                            </td>
                            <td>
                                <select name="employmentType" form="edit-job-${job.id}" style="min-width:115px;">
                                    <option value="Full Time" ${job.employmentType == 'Full Time' ? 'selected' : ''}>Full Time</option>
                                    <option value="Part Time" ${job.employmentType == 'Part Time' ? 'selected' : ''}>Part Time</option>
                                    <option value="Internship" ${job.employmentType == 'Internship' ? 'selected' : ''}>Internship</option>
                                    <option value="Contract" ${job.employmentType == 'Contract' ? 'selected' : ''}>Contract</option>
                                    <c:if test="${job.employmentType != 'Full Time' && job.employmentType != 'Part Time' && job.employmentType != 'Internship' && job.employmentType != 'Contract'}">
                                        <option value="<c:out value='${job.employmentType}' />" selected><c:out value="${job.employmentType}" /></option>
                                    </c:if>
                                </select>
                            </td>
                            <td>
                                <textarea name="description" form="edit-job-${job.id}" rows="2" style="width:100%; min-width:200px;"><c:out value="${job.description}" /></textarea>
                            </td>
                            <td style="text-align:center;">
                                <input type="checkbox" name="active" form="edit-job-${job.id}" value="true" ${job.active ? 'checked' : ''} title="Visible on website" />
                            </td>
                            <td>
                                <div class="inline-form">
                                    <form id="edit-job-${job.id}" class="js-edit-job-form" method="post" action="${pageContext.request.contextPath}/jsp/admin/jobs/update" style="margin:0;">
                                        <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                                        <input type="hidden" name="id" value="<c:out value='${job.id}' />" />
                                        <button type="submit" class="btn btn-teal btn-sm">Save</button>
                                    </form>
                                    <form class="js-delete-job-form" method="post" action="${pageContext.request.contextPath}/jsp/admin/jobs/delete" style="margin:0;">
                                        <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}" />
                                        <input type="hidden" name="id" value="<c:out value='${job.id}' />" />
                                        <input type="hidden" name="title" value="<c:out value='${job.title}' />" />
                                        <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    </c:forEach>
                    <c:if test="${empty jobs}">
                        <tr><td colspan="8">No job openings found. Use the form above to add your first opening.</td></tr>
                    </c:if>
                    <tr id="openingNoMatchRow" style="display:none;"><td colspan="8">No job openings match the active filters.</td></tr>
                    </tbody>
                </table>
            </div>
            <c:if test="${not empty jobs}">
                <div id="openingBottomSaveBar" style="margin-top:14px; display:flex; justify-content:flex-end;">
                    <button type="submit" form="save-all-jobs-form" class="btn btn-teal">Save All Changes</button>
                </div>
            </c:if>
        </div>
    </section>

</div>

<footer style="text-align:center; padding:18px 20px 28px; color:#64748b; font-size:0.85rem;">
    Copyright &copy; 2026 Senchola Technology Solutions. All rights reserved.
</footer>

<!-- PDF / Attachment Preview Modal -->
<div id="pdfPreviewModal" class="pdf-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pdfModalTitle">
    <div class="pdf-modal">
        <div class="pdf-modal-header">
            <span id="pdfModalTitle" class="pdf-modal-title">Document Preview</span>
            <div class="pdf-modal-actions">
                <a id="pdfModalNewTab" class="btn btn-outline btn-sm" href="#" target="_blank" rel="noopener">Open in New Tab</a>
                <a id="pdfModalDownload" class="btn btn-teal btn-sm" href="#">Download</a>
                <button id="pdfModalClose" type="button" class="btn btn-ghost btn-sm">Close</button>
            </div>
        </div>
        <iframe id="pdfModalFrame" class="pdf-modal-frame" title="Attachment Preview"></iframe>
    </div>
</div>

<script>
    (function () {
        var syncChannel = null;
        var toastTimer = null;

        function notifyPublicJobsSynced() {
            var now = Date.now();
            try { localStorage.setItem('senchola_jobs_updated_at', String(now)); } catch (e) {}
            try {
                if (typeof BroadcastChannel !== 'undefined') {
                    if (!syncChannel) syncChannel = new BroadcastChannel('senchola-content-sync');
                    syncChannel.postMessage({ type: 'jobs-updated', at: now });
                }
            } catch (e) {}
        }

        if (${not empty jobsUpdated and jobsUpdated ? 'true' : 'false'}) {
            notifyPublicJobsSynced();
        }

        function showAjaxFeedback(ok, message) {
            var serverFlashes = document.querySelectorAll('.js-server-flash');
            serverFlashes.forEach(function (el) { el.style.display = 'none'; });

            var alertEl = document.getElementById('ajaxStatusAlert');
            if (alertEl) {
                alertEl.className = 'alert ' + (ok ? 'alert-ok' : 'alert-err');
                alertEl.textContent = message;
                alertEl.style.display = 'block';
            }

            var toastEl = document.getElementById('ajaxFloatingToast');
            if (toastEl) {
                toastEl.className = 'ajax-floating-toast ' + (ok ? 'is-ok' : 'is-err');
                toastEl.textContent = message;
                if (toastTimer) clearTimeout(toastTimer);
                toastTimer = setTimeout(function () {
                    toastEl.className = 'ajax-floating-toast';
                }, 4200);
            }
        }

        function setSectionCounts(navId, kpiId, badgeId, count, badgeSuffix) {
            var navEl = document.getElementById(navId);
            if (navEl) navEl.textContent = String(count);
            var kpiEl = document.getElementById(kpiId);
            if (kpiEl) kpiEl.textContent = String(count);
            var badgeEl = document.getElementById(badgeId);
            if (badgeEl) badgeEl.textContent = String(count) + ' ' + badgeSuffix;
        }

        function ensureEmptyTableRow(tbodySelector, rowSelector, colSpan, message, beforeSelector) {
            var tbody = document.querySelector(tbodySelector);
            if (!tbody) return;
            var remaining = tbody.querySelectorAll(rowSelector).length;
            var existingEmpty = tbody.querySelector('.js-empty-placeholder');
            if (remaining === 0 && !existingEmpty) {
                var tr = document.createElement('tr');
                tr.className = 'js-empty-placeholder';
                var td = document.createElement('td');
                td.colSpan = colSpan;
                td.textContent = message;
                tr.appendChild(td);
                var beforeEl = beforeSelector ? tbody.querySelector(beforeSelector) : null;
                if (beforeEl) {
                    tbody.insertBefore(tr, beforeEl);
                } else {
                    tbody.appendChild(tr);
                }
            }
        }

        function ensureEmptySheetRow(tbodySelector, rowSelector, colSpan, message) {
            var tbody = document.querySelector(tbodySelector);
            if (!tbody) return;
            var remaining = tbody.querySelectorAll(rowSelector).length;
            if (remaining === 0 && !tbody.querySelector('.js-empty-placeholder')) {
                var tr = document.createElement('tr');
                tr.className = 'js-empty-placeholder';
                var numTd = document.createElement('td');
                numTd.className = 'row-num';
                numTd.textContent = '1';
                var msgTd = document.createElement('td');
                msgTd.colSpan = colSpan;
                msgTd.textContent = message;
                tr.appendChild(numTd);
                tr.appendChild(msgTd);
                tbody.appendChild(tr);
            }
        }

        function postAjaxForm(formEl, triggerBtn, busyLabel) {
            var btn = triggerBtn || formEl.querySelector('button[type="submit"]');
            var originalText = btn ? btn.textContent : '';
            if (btn) {
                btn.disabled = true;
                if (busyLabel) btn.textContent = busyLabel;
            }
            var params = new URLSearchParams(new FormData(formEl));
            return fetch(formEl.getAttribute('action'), {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json',
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
                },
                body: params.toString()
            }).then(function (resp) {
                var contentType = resp.headers.get('content-type') || '';
                if ((resp.redirected && resp.url && resp.url.indexOf('/jsp/login') !== -1) || contentType.indexOf('application/json') === -1) {
                    window.location.reload();
                    return Promise.reject(new Error('Session refreshed; reloading dashboard.'));
                }
                return resp.json().then(function (data) {
                    if (!resp.ok || !data || data.ok === false) {
                        var errMsg = (data && data.message) ? data.message : ('Request failed (' + resp.status + ')');
                        throw new Error(errMsg);
                    }
                    return data;
                });
            }).finally(function () {
                if (btn && btn.isConnected) {
                    btn.disabled = false;
                    btn.textContent = originalText;
                }
            });
        }

        function populateDynamicOptions(selectEl, rows, attrName) {
            if (!selectEl) return;
            var currentVal = selectEl.value || '';
            while (selectEl.options.length > 1) {
                selectEl.remove(1);
            }
            var seen = {};
            rows.forEach(function (r) {
                var val = (r.getAttribute(attrName) || '').trim();
                if (val) seen[val] = true;
            });
            Object.keys(seen).sort().forEach(function (val) {
                var opt = document.createElement('option');
                opt.value = val;
                opt.textContent = val;
                selectEl.appendChild(opt);
            });
            if (currentVal && seen[currentVal]) {
                selectEl.value = currentVal;
            } else {
                selectEl.value = '';
            }
        }

        function updateCounter(pill, shown, total) {
            if (!pill) return;
            pill.textContent = 'Showing ' + shown + ' of ' + total;
        }

        function syncCheckboxMaster(selectAllId, rowCbClass) {
            var selectAllEl = document.getElementById(selectAllId);
            if (!selectAllEl) return;
            var visibleBoxes = Array.from(document.querySelectorAll('.' + rowCbClass)).filter(function (cb) {
                var tr = cb.closest('tr');
                return tr && !tr.hidden;
            });
            var checkedCount = visibleBoxes.filter(function (cb) { return cb.checked; }).length;
            selectAllEl.checked = visibleBoxes.length > 0 && checkedCount === visibleBoxes.length;
            selectAllEl.indeterminate = checkedCount > 0 && checkedCount < visibleBoxes.length;
        }

        /* 1. Refund Tickets Filter */
        (function () {
            var rows = Array.from(document.querySelectorAll('#refundMainTable .js-refund-row'));
            var qEl = document.getElementById('refundSearchInput');
            var engEl = document.getElementById('refundEngagementFilter');
            var stEl = document.getElementById('refundStatusFilter');
            var resetEl = document.getElementById('refundResetBtn');
            var pill = document.getElementById('refundCountPill');
            var noMatch = document.getElementById('refundNoMatchRow');

            populateDynamicOptions(engEl, rows, 'data-engagement');

            function filter() {
                var q = (qEl.value || '').trim().toLowerCase();
                var eng = engEl.value || '';
                var st = stEl.value || '';
                var shown = 0;
                rows.forEach(function (r) {
                    var ok = (!eng || r.getAttribute('data-engagement') === eng)
                        && (!st || r.getAttribute('data-status') === st)
                        && (!q || (r.innerText || '').toLowerCase().indexOf(q) !== -1);
                    r.hidden = !ok;
                    if (ok) shown++;
                });
                if (noMatch) noMatch.style.display = (rows.length > 0 && shown === 0) ? '' : 'none';
                updateCounter(pill, shown, rows.length);
            }
            [qEl, engEl, stEl].forEach(function (el) { if (el) el.addEventListener('input', filter); if (el) el.addEventListener('change', filter); });
            if (resetEl) resetEl.addEventListener('click', function () { qEl.value = ''; engEl.value = ''; stEl.value = ''; filter(); });
            filter();
        })();

        /* 2. Consultations Filter (Syncs Main Table + Excel Preview) */
        var refreshConsultFilter = (function () {
            var qEl = document.getElementById('consultSearchInput');
            var stEl = document.getElementById('consultStatusFilter');
            var attEl = document.getElementById('consultAttachmentFilter');
            var fromEl = document.getElementById('consultDateFrom');
            var toEl = document.getElementById('consultDateTo');
            var resetEl = document.getElementById('consultResetBtn');
            var pill = document.getElementById('consultCountPill');
            var noMatch = document.getElementById('consultNoMatchRow');

            function filter() {
                var rows = Array.from(document.querySelectorAll('#consultMainTable .js-consult-row'));
                var sheetRows = Array.from(document.querySelectorAll('#consultationExcelTable .js-consult-sheet-row'));
                var q = (qEl.value || '').trim().toLowerCase();
                var st = stEl.value || '';
                var att = attEl.value || '';
                var fromD = fromEl.value || '';
                var toD = toEl.value || '';
                var visibleRefs = {};
                var shown = 0;

                rows.forEach(function (r) {
                    var dIso = r.getAttribute('data-date-iso') || '';
                    var ok = (!st || r.getAttribute('data-status') === st)
                        && (!att || r.getAttribute('data-has-file') === att)
                        && (!fromD || (dIso && dIso >= fromD))
                        && (!toD || (dIso && dIso <= toD))
                        && (!q || (r.innerText || '').toLowerCase().indexOf(q) !== -1);
                    r.hidden = !ok;
                    if (!ok) {
                        var cb = r.querySelector('.js-consult-cb');
                        if (cb) cb.checked = false;
                    } else {
                        shown++;
                        visibleRefs[r.getAttribute('data-ref') || ''] = true;
                    }
                });

                var sheetIdx = 0;
                sheetRows.forEach(function (sr) {
                    var show = !!visibleRefs[sr.getAttribute('data-ref') || ''];
                    sr.hidden = !show;
                    if (show) {
                        sheetIdx++;
                        var rn = sr.querySelector('.row-num');
                        if (rn) rn.textContent = String(sheetIdx);
                    }
                });

                if (noMatch) noMatch.style.display = (rows.length > 0 && shown === 0) ? '' : 'none';
                updateCounter(pill, shown, rows.length);
                syncCheckboxMaster('selectAllConsultations', 'js-consult-cb');
                return rows.length;
            }
            [qEl, stEl, attEl, fromEl, toEl].forEach(function (el) {
                if (el) { el.addEventListener('input', filter); el.addEventListener('change', filter); }
            });
            if (resetEl) resetEl.addEventListener('click', function () {
                qEl.value = ''; stEl.value = ''; attEl.value = ''; fromEl.value = ''; toEl.value = ''; filter();
            });
            filter();
            return filter;
        })();

        /* 3. Job Applications Filter (Syncs Main Table + Candidate Excel Preview) */
        var refreshJobAppFilter = (function () {
            var initialRows = Array.from(document.querySelectorAll('#jobAppMainTable .js-jobapp-row'));
            var qEl = document.getElementById('jobAppSearchInput');
            var roleEl = document.getElementById('jobAppRoleFilter');
            var expEl = document.getElementById('jobAppExpFilter');
            var stEl = document.getElementById('jobAppStatusFilter');
            var resEl = document.getElementById('jobAppResumeFilter');
            var fromEl = document.getElementById('jobAppDateFrom');
            var toEl = document.getElementById('jobAppDateTo');
            var resetEl = document.getElementById('jobAppResetBtn');
            var pill = document.getElementById('jobAppCountPill');
            var noMatch = document.getElementById('jobAppNoMatchRow');

            populateDynamicOptions(roleEl, initialRows, 'data-role');
            populateDynamicOptions(expEl, initialRows, 'data-exp');

            function filter() {
                var rows = Array.from(document.querySelectorAll('#jobAppMainTable .js-jobapp-row'));
                var sheetRows = Array.from(document.querySelectorAll('#candidatesExcelTable .js-jobapp-sheet-row'));
                var q = (qEl.value || '').trim().toLowerCase();
                var role = roleEl.value || '';
                var exp = expEl.value || '';
                var st = stEl.value || '';
                var res = resEl.value || '';
                var fromD = fromEl.value || '';
                var toD = toEl.value || '';
                var visibleRefs = {};
                var shown = 0;

                rows.forEach(function (r) {
                    var dIso = r.getAttribute('data-date-iso') || '';
                    var ok = (!role || r.getAttribute('data-role') === role)
                        && (!exp || r.getAttribute('data-exp') === exp)
                        && (!st || r.getAttribute('data-status') === st)
                        && (!res || r.getAttribute('data-has-resume') === res)
                        && (!fromD || (dIso && dIso >= fromD))
                        && (!toD || (dIso && dIso <= toD))
                        && (!q || (r.innerText || '').toLowerCase().indexOf(q) !== -1);
                    r.hidden = !ok;
                    if (!ok) {
                        var cb = r.querySelector('.js-jobapp-cb');
                        if (cb) cb.checked = false;
                    } else {
                        shown++;
                        visibleRefs[r.getAttribute('data-ref') || ''] = true;
                    }
                });

                var sheetIdx = 0;
                sheetRows.forEach(function (sr) {
                    var show = !!visibleRefs[sr.getAttribute('data-ref') || ''];
                    sr.hidden = !show;
                    if (show) {
                        sheetIdx++;
                        var rn = sr.querySelector('.row-num');
                        if (rn) rn.textContent = String(sheetIdx);
                    }
                });

                if (noMatch) noMatch.style.display = (rows.length > 0 && shown === 0) ? '' : 'none';
                updateCounter(pill, shown, rows.length);
                syncCheckboxMaster('selectAllJobApplications', 'js-jobapp-cb');
                return rows.length;
            }
            [qEl, roleEl, expEl, stEl, resEl, fromEl, toEl].forEach(function (el) {
                if (el) { el.addEventListener('input', filter); el.addEventListener('change', filter); }
            });
            if (resetEl) resetEl.addEventListener('click', function () {
                qEl.value = ''; roleEl.value = ''; expEl.value = ''; stEl.value = ''; resEl.value = ''; fromEl.value = ''; toEl.value = ''; filter();
            });
            filter();
            return filter;
        })();

        /* 4. Job Openings Filter */
        var refreshOpeningFilter = (function () {
            var qEl = document.getElementById('openingSearchInput');
            var deptEl = document.getElementById('openingDeptFilter');
            var typeEl = document.getElementById('openingTypeFilter');
            var visEl = document.getElementById('openingVisibleFilter');
            var resetEl = document.getElementById('openingResetBtn');
            var pill = document.getElementById('openingCountPill');
            var noMatch = document.getElementById('openingNoMatchRow');

            function syncDeptDropdown(rows) {
                populateDynamicOptions(deptEl, rows, 'data-dept');
            }

            syncDeptDropdown(Array.from(document.querySelectorAll('#openingMainTable .js-opening-row')));

            function filter(rebuildDepts) {
                var rows = Array.from(document.querySelectorAll('#openingMainTable .js-opening-row'));
                if (rebuildDepts) syncDeptDropdown(rows);
                var q = (qEl.value || '').trim().toLowerCase();
                var dept = deptEl.value || '';
                var type = typeEl.value || '';
                var vis = visEl.value || '';
                var shown = 0;

                rows.forEach(function (r) {
                    var titleVal = (r.querySelector('input[name="title"]') || {}).value || '';
                    var deptVal = (r.querySelector('input[name="department"]') || {}).value || '';
                    var locVal = (r.querySelector('input[name="location"]') || {}).value || '';
                    var typeVal = (r.querySelector('select[name="employmentType"]') || {}).value || '';
                    var descVal = (r.querySelector('textarea[name="description"]') || {}).value || '';
                    var activeVal = ((r.querySelector('input[name="active"]') || {}).checked) ? 'active' : 'hidden';
                    var idText = (r.getAttribute('data-job-id') || '');
                    var haystack = (idText + ' ' + titleVal + ' ' + deptVal + ' ' + locVal + ' ' + typeVal + ' ' + descVal).toLowerCase();

                    var ok = (!dept || deptVal === dept)
                        && (!type || typeVal === type)
                        && (!vis || activeVal === vis)
                        && (!q || haystack.indexOf(q) !== -1);
                    r.hidden = !ok;
                    if (ok) shown++;
                });

                if (noMatch) noMatch.style.display = (rows.length > 0 && shown === 0) ? '' : 'none';
                updateCounter(pill, shown, rows.length);
                return rows.length;
            }
            [qEl, deptEl, typeEl, visEl].forEach(function (el) {
                if (el) {
                    el.addEventListener('input', function () { filter(false); });
                    el.addEventListener('change', function () { filter(false); });
                }
            });
            if (resetEl) resetEl.addEventListener('click', function () { qEl.value = ''; deptEl.value = ''; typeEl.value = ''; visEl.value = ''; filter(false); });
            filter(false);
            return function () { return filter(true); };
        })();

        /* 5. PDF / Attachment Preview Modal */
        var pdfModal = document.getElementById('pdfPreviewModal');
        var frame = document.getElementById('pdfModalFrame');
        var titleEl = document.getElementById('pdfModalTitle');
        var newTabLink = document.getElementById('pdfModalNewTab');
        var downloadLink = document.getElementById('pdfModalDownload');
        var closeBtn = document.getElementById('pdfModalClose');

        function closePdfModal() {
            pdfModal.classList.remove('is-open');
            frame.src = 'about:blank';
        }

        document.addEventListener('click', function (e) {
            var btn = e.target.closest('.js-doc-preview');
            if (!btn) return;
            var previewUrl = btn.getAttribute('data-preview-url');
            var downloadUrl = btn.getAttribute('data-download-url');
            var fileName = btn.getAttribute('data-filename') || 'Attachment';

            if (!/\.(pdf|png|jpe?g)$/i.test(fileName)) {
                window.location.href = downloadUrl;
                return;
            }
            titleEl.textContent = fileName;
            newTabLink.href = previewUrl;
            downloadLink.href = downloadUrl;
            frame.src = previewUrl;
            pdfModal.classList.add('is-open');
        });

        closeBtn.addEventListener('click', closePdfModal);
        pdfModal.addEventListener('click', function (e) { if (e.target === pdfModal) closePdfModal(); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && pdfModal.classList.contains('is-open')) closePdfModal();
        });

        /* 8. Instant AJAX Save & Delete Handlers for Jobs, Consultations & Job Applications */
        function syncOpeningRowMeta(tr) {
            if (!tr) return;
            var titleEl = tr.querySelector('input[name="title"]');
            var deptEl = tr.querySelector('input[name="department"]');
            var typeEl = tr.querySelector('select[name="employmentType"]');
            var activeCb = tr.querySelector('input[name="active"]');
            if (deptEl) tr.setAttribute('data-dept', deptEl.value || '');
            if (typeEl) tr.setAttribute('data-type', typeEl.value || '');
            tr.setAttribute('data-active', (activeCb && activeCb.checked) ? 'active' : 'hidden');
            var delTitleInput = tr.querySelector('.js-delete-job-form input[name="title"]');
            if (delTitleInput && titleEl) delTitleInput.value = titleEl.value || '';
        }

        document.addEventListener('submit', function (e) {
            var deleteJobForm = e.target && e.target.classList && e.target.classList.contains('js-delete-job-form')
                ? e.target
                : null;
            if (deleteJobForm) {
                e.preventDefault();
                if (!confirm('Delete this job opening?')) return;
                var trDel = deleteJobForm.closest('tr.js-opening-row');
                var delBtn = e.submitter || deleteJobForm.querySelector('button[type="submit"]');
                postAjaxForm(deleteJobForm, delBtn, 'Deleting...').then(function (data) {
                    if (trDel) trDel.remove();
                    var remainingJobs = refreshOpeningFilter();
                    setSectionCounts('openingNavCount', 'openingKpiCount', 'openingSectionCountBadge', remainingJobs, 'Total Openings');
                    ensureEmptyTableRow('#openingMainTable tbody', '.js-opening-row', 8, 'No job openings found. Use the form above to add your first opening.', '#openingNoMatchRow');
                    if (remainingJobs === 0) {
                        var saveAllForm = document.getElementById('save-all-jobs-form');
                        if (saveAllForm) saveAllForm.style.display = 'none';
                        var bottomSaveBar = document.getElementById('openingBottomSaveBar');
                        if (bottomSaveBar) bottomSaveBar.style.display = 'none';
                    }
                    notifyPublicJobsSynced();
                    showAjaxFeedback(true, data.message || 'Deleted job opening.');
                }).catch(function (err) {
                    showAjaxFeedback(false, err.message || 'Could not delete job opening.');
                });
                return;
            }

            var editJobForm = e.target && e.target.classList && e.target.classList.contains('js-edit-job-form')
                ? e.target
                : null;
            if (editJobForm) {
                e.preventDefault();
                var trEdit = editJobForm.closest('tr.js-opening-row');
                if (trEdit) {
                    var reqFields = trEdit.querySelectorAll('input[required], select[required], textarea[required]');
                    for (var rf = 0; rf < reqFields.length; rf++) {
                        if (!reqFields[rf].checkValidity()) {
                            trEdit.hidden = false;
                            reqFields[rf].reportValidity();
                            return;
                        }
                    }
                }
                var saveBtn = e.submitter || editJobForm.querySelector('button[type="submit"]');
                postAjaxForm(editJobForm, saveBtn, 'Saving...').then(function (data) {
                    syncOpeningRowMeta(trEdit);
                    refreshOpeningFilter();
                    notifyPublicJobsSynced();
                    showAjaxFeedback(true, data.message || 'Saved job opening.');
                }).catch(function (err) {
                    showAjaxFeedback(false, err.message || 'Could not save job opening.');
                });
            }
        });

        function bindBatchSaveForm(formId, hiddenContainerId, rowSelector, extractRowFields) {
            var formEl = document.getElementById(formId);
            var containerEl = document.getElementById(hiddenContainerId);
            if (!formEl || !containerEl) return;
            formEl.addEventListener('submit', function (e) {
                e.preventDefault();
                var rows = Array.from(document.querySelectorAll(rowSelector));
                for (var i = 0; i < rows.length; i++) {
                    var fields = rows[i].querySelectorAll('input[required], select[required], textarea[required]');
                    for (var j = 0; j < fields.length; j++) {
                        if (!fields[j].checkValidity()) {
                            rows[i].hidden = false;
                            fields[j].reportValidity();
                            return;
                        }
                    }
                }
                containerEl.innerHTML = '';
                rows.forEach(function (tr, idx) {
                    var prefix = 'rows[' + idx + '].';
                    var rowMap = extractRowFields(tr);
                    Object.keys(rowMap).forEach(function (key) {
                        var input = document.createElement('input');
                        input.type = 'hidden';
                        input.name = prefix + key;
                        input.value = rowMap[key];
                        containerEl.appendChild(input);
                    });
                });

                var submitBtn = e.submitter || document.querySelector('button[type="submit"][form="' + formId + '"]') || formEl.querySelector('button[type="submit"]');
                postAjaxForm(formEl, submitBtn, 'Saving All...').then(function (data) {
                    rows.forEach(syncOpeningRowMeta);
                    refreshOpeningFilter();
                    notifyPublicJobsSynced();
                    showAjaxFeedback(true, data.message || 'Saved all job openings.');
                }).catch(function (err) {
                    showAjaxFeedback(false, err.message || 'Could not save job openings.');
                });
            });
        }

        bindBatchSaveForm('save-all-jobs-form', 'saveAllHiddenFields', 'tr[data-job-id]', function (tr) {
            var activeCb = tr.querySelector('input[name="active"]');
            return {
                id: tr.getAttribute('data-job-id') || '',
                title: (tr.querySelector('input[name="title"]') || {}).value || '',
                department: (tr.querySelector('input[name="department"]') || {}).value || '',
                location: (tr.querySelector('input[name="location"]') || {}).value || '',
                employmentType: (tr.querySelector('select[name="employmentType"]') || {}).value || '',
                description: (tr.querySelector('textarea[name="description"]') || {}).value || '',
                active: activeCb && activeCb.checked ? 'true' : 'false'
            };
        });

        function bindSelectAllAndDelete(config) {
            var selectAllEl = document.getElementById(config.selectAllId);
            var formEl = document.getElementById(config.formId);
            var containerEl = document.getElementById(config.hiddenContainerId);
            var getVisibleBoxes = function () {
                return Array.from(document.querySelectorAll('.' + config.rowCbClass)).filter(function (cb) {
                    var tr = cb.closest('tr');
                    return tr && !tr.hidden;
                });
            };
            if (selectAllEl) {
                selectAllEl.addEventListener('change', function () {
                    getVisibleBoxes().forEach(function (cb) { cb.checked = selectAllEl.checked; });
                    selectAllEl.indeterminate = false;
                });
                document.addEventListener('change', function (e) {
                    if (!e.target || !e.target.classList || !e.target.classList.contains(config.rowCbClass)) return;
                    syncCheckboxMaster(config.selectAllId, config.rowCbClass);
                });
            }
            if (formEl && containerEl) {
                formEl.addEventListener('submit', function (e) {
                    e.preventDefault();
                    var selected = Array.from(document.querySelectorAll('.' + config.rowCbClass)).filter(function (cb) {
                        var tr = cb.closest('tr');
                        return cb.checked && tr && !tr.hidden;
                    });
                    if (selected.length === 0) {
                        alert('Please select at least one ' + config.itemLabel + ' to delete.');
                        return;
                    }
                    if (!confirm('Delete ' + selected.length + ' selected ' + config.itemLabel + '(s)?')) {
                        return;
                    }
                    containerEl.innerHTML = '';
                    selected.forEach(function (cb) {
                        var input = document.createElement('input');
                        input.type = 'hidden';
                        input.name = 'ids';
                        input.value = cb.value;
                        containerEl.appendChild(input);
                    });

                    var submitBtn = e.submitter || document.querySelector('button[type="submit"][form="' + config.formId + '"]') || formEl.querySelector('button[type="submit"]');
                    postAjaxForm(formEl, submitBtn, 'Deleting...').then(function (data) {
                        selected.forEach(function (cb) {
                            var tr = cb.closest('tr');
                            if (!tr) return;
                            var ref = tr.getAttribute('data-ref') || '';
                            tr.remove();
                            if (ref && config.sheetTableId) {
                                Array.from(document.querySelectorAll('#' + config.sheetTableId + ' tbody tr[data-ref]')).forEach(function (sr) {
                                    if ((sr.getAttribute('data-ref') || '') === ref) sr.remove();
                                });
                            }
                        });

                        var remaining = config.refreshFn();
                        setSectionCounts(config.navId, config.kpiId, config.badgeId, remaining, 'Total');
                        ensureEmptyTableRow('#' + config.mainTableId + ' tbody', config.mainRowSelector, 9, config.emptyMainText, config.noMatchSelector);
                        ensureEmptySheetRow('#' + config.sheetTableId + ' tbody', config.sheetRowSelector, config.sheetColSpan, config.emptySheetText);
                        if (remaining === 0) {
                            formEl.style.display = 'none';
                            var bottomBar = document.getElementById(config.bottomBarId);
                            if (bottomBar) bottomBar.style.display = 'none';
                        }
                        showAjaxFeedback(true, data.message || ('Deleted selected ' + config.itemLabel + '(s).'));
                    }).catch(function (err) {
                        showAjaxFeedback(false, err.message || ('Could not delete selected ' + config.itemLabel + '(s).'));
                    });
                });
            }
        }

        bindSelectAllAndDelete({
            selectAllId: 'selectAllConsultations',
            rowCbClass: 'js-consult-cb',
            formId: 'delete-selected-consultations-form',
            hiddenContainerId: 'deleteConsultHiddenFields',
            bottomBarId: 'consultBottomDeleteBar',
            itemLabel: 'consultation request',
            mainTableId: 'consultMainTable',
            mainRowSelector: '.js-consult-row',
            noMatchSelector: '#consultNoMatchRow',
            sheetTableId: 'consultationExcelTable',
            sheetRowSelector: '.js-consult-sheet-row',
            sheetColSpan: 8,
            emptyMainText: 'No consultation requests yet.',
            emptySheetText: 'No consultation records yet.',
            navId: 'consultNavCount',
            kpiId: 'consultKpiCount',
            badgeId: 'consultSectionCountBadge',
            refreshFn: refreshConsultFilter
        });

        bindSelectAllAndDelete({
            selectAllId: 'selectAllJobApplications',
            rowCbClass: 'js-jobapp-cb',
            formId: 'delete-selected-jobapps-form',
            hiddenContainerId: 'deleteJobAppsHiddenFields',
            bottomBarId: 'jobAppBottomDeleteBar',
            itemLabel: 'job application',
            mainTableId: 'jobAppMainTable',
            mainRowSelector: '.js-jobapp-row',
            noMatchSelector: '#jobAppNoMatchRow',
            sheetTableId: 'candidatesExcelTable',
            sheetRowSelector: '.js-jobapp-sheet-row',
            sheetColSpan: 11,
            emptyMainText: 'No job applications submitted yet.',
            emptySheetText: 'No candidate records yet.',
            navId: 'jobAppNavCount',
            kpiId: 'jobAppKpiCount',
            badgeId: 'jobAppSectionCountBadge',
            refreshFn: refreshJobAppFilter
        });
    })();
</script>
</body>
</html>
