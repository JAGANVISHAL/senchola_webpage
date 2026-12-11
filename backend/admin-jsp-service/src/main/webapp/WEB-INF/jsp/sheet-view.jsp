<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/png" href="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" />
    <link rel="shortcut icon" type="image/png" href="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" />
    <title><c:out value="${sheetTitle}" /> | Senchola Admin</title>
    <style>
        * { box-sizing: border-box; }
        html, body { height: 100%; margin: 0; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: #f1f5f9; color: #0f172a; display: flex; flex-direction: column; }
        .top-bar { flex-shrink: 0; position: relative; background: linear-gradient(135deg, #06131f 0%, #0b2437 65%, #0e2e44 100%); color: #ffffff; padding: 13px 22px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; border-bottom: 2px solid #0b8f77; }
        .top-title { display: flex; align-items: center; gap: 12px; }
        .sheet-icon { width: 38px; height: 38px; border-radius: 10px; background: linear-gradient(145deg, #0c273a, #06131f); border: 1px solid rgba(94, 234, 212, 0.42); display: grid; place-items: center; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14); flex-shrink: 0; }
        .top-title h1 { margin: 0; font-size: 1.08rem; font-weight: 800; color: #f8fafc; letter-spacing: -0.01em; }
        .top-title span { font-size: 0.78rem; color: #94a3b8; display: block; margin-top: 1px; }
        .top-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 8px; font-size: 0.82rem; font-weight: 700; text-decoration: none; border: 0; cursor: pointer; }
        .btn-teal { background: #0b8f77; color: #ffffff; }
        .btn-teal:hover { background: #076c5a; }
        .btn-light { background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; }
        .btn-light:hover { background: #f8fafc; }
        .btn-dark { background: #1e293b; color: #e2e8f0; border: 1px solid #475569; }
        .btn-dark:hover { background: #334155; }
        .warn-bar { flex-shrink: 0; background: #fffbeb; border-bottom: 1px solid #fde68a; color: #92400e; padding: 9px 20px; font-size: 0.84rem; font-weight: 600; }
        .toolbar { flex-shrink: 0; background: #ffffff; border-bottom: 1px solid #cbd5e1; padding: 10px 20px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
        .toolbar-filters { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: 1; }
        .toolbar input[type="search"], .toolbar select { padding: 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.84rem; min-width: 190px; }
        .badge-count { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 5px 11px; border-radius: 9999px; font-size: 0.78rem; font-weight: 700; }
        .formula-bar { flex-shrink: 0; background: #f8fafc; border-bottom: 1px solid #cbd5e1; padding: 6px 20px; display: flex; align-items: center; gap: 10px; font-size: 0.82rem; }
        .cell-ref { min-width: 58px; text-align: center; font-weight: 800; color: #076c5a; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 5px; padding: 3px 8px; font-family: Consolas, monospace; }
        .fx-label { font-style: italic; font-weight: 700; color: #64748b; padding: 0 4px; }
        .formula-val { flex: 1; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 5px; padding: 4px 10px; min-height: 26px; font-family: Consolas, 'Segoe UI', sans-serif; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .grid-wrap { flex: 1; min-height: 0; overflow: auto; background: #ffffff; }
        table.gs-grid { width: 100%; border-collapse: collapse; font-size: 0.84rem; font-family: 'Segoe UI', Arial, sans-serif; }
        table.gs-grid th, table.gs-grid td { border: 1px solid #e2e8f0; padding: 8px 11px; text-align: left; vertical-align: top; max-width: 360px; color: #0f172a; }
        table.gs-grid thead tr.col-letters th { background: #f1f5f9; color: #475569; text-align: center; font-weight: 700; font-size: 0.74rem; padding: 4px 8px; position: sticky; top: 0; z-index: 3; }
        table.gs-grid thead tr.col-headers th { background: #0b8f77; color: #ffffff; font-weight: 700; position: sticky; top: 24px; z-index: 2; cursor: pointer; user-select: none; white-space: nowrap; }
        table.gs-grid thead tr.col-headers th:hover { background: #076c5a; }
        table.gs-grid tbody tr:nth-child(even) { background: #f8fafc; }
        table.gs-grid tbody tr:hover { background: #ecfdf5; }
        table.gs-grid td.row-idx { background: #f1f5f9; color: #475569; font-weight: 700; text-align: center; width: 42px; position: sticky; left: 0; z-index: 1; }
        table.gs-grid td.is-active { outline: 2px solid #0b8f77; outline-offset: -2px; background: #d1fae5 !important; }
        .empty-cell { text-align: center !important; padding: 28px 16px !important; color: #475569 !important; font-weight: 600; background: #f8fafc; }
        .toast { background: #10b981; color: #052e27; padding: 6px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 800; display: none; }
        @media print { .top-bar, .toolbar, .formula-bar, .warn-bar { display: none; } }
    </style>
</head>
<body>
<div class="top-bar">
    <div class="top-title">
        <div class="sheet-icon">
            <img src="${pageContext.request.contextPath}/jsp/assets/senchola-mark.png?v=4" alt="Senchola Logo" width="22" height="22" style="display:block; object-fit:contain; filter:brightness(1.26) saturate(1.12);" />
        </div>
        <div>
            <h1><c:out value="${sheetTitle}" /></h1>
            <span>Senchola Data Sheet View · <c:out value="${rowCount}" /> Record(s) Loaded</span>
        </div>
    </div>
    <div class="top-actions">
        <span id="copyToast" class="toast">Copied! Press Ctrl+V in cell A1 of Google Sheets</span>
        <c:if test="${not empty sheetsStatus.webhookConfigured and sheetsStatus.webhookConfigured}">
            <button type="button" id="openGsheetDirectBtn" class="btn btn-teal">Sync &amp; Open Linked Google Sheet</button>
        </c:if>
        <button type="button" id="copyAllBtn" class="btn btn-light">Copy All Rows</button>
        <a class="btn btn-light" href="${pageContext.request.contextPath}${exportPath}?format=csv">Download CSV</a>
        <a class="btn btn-teal" href="${pageContext.request.contextPath}${exportPath}?format=xlsx">Download Excel (.xlsx)</a>
        <button type="button" id="printSheetBtn" class="btn btn-dark">Print</button>
        <a class="btn btn-dark" href="${pageContext.request.contextPath}/jsp/admin/dashboard">← Back to Admin Portal</a>
    </div>
</div>

<c:if test="${not empty sheetWarning}">
    <div class="warn-bar"><c:out value="${sheetWarning}" /></div>
</c:if>

<div class="toolbar">
    <div class="toolbar-filters">
        <input type="search" id="sheetSearchInput" placeholder="Search any cell in this sheet..." />
        <select id="sheetStatusFilter">
            <option value="">All Statuses</option>
        </select>
        <button type="button" id="resetSheetFilter" class="btn btn-light" style="padding:6px 12px;">Reset</button>
    </div>
    <span id="sheetCountBadge" class="badge-count">Showing 0 rows</span>
</div>

<div class="formula-bar">
    <span id="activeCellRef" class="cell-ref">A1</span>
    <span class="fx-label">fx</span>
    <div id="activeFormulaVal" class="formula-val">Click any cell to inspect its content. Click any green column header to sort.</div>
</div>

<div class="grid-wrap">
    <table class="gs-grid" id="liveSpreadsheetTable">
        <c:choose>
            <c:when test="${sheetTarget == 'consultations'}">
                <thead>
                <tr class="col-letters">
                    <th></th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th><th>F</th><th>G</th><th>H</th>
                </tr>
                <tr class="col-headers">
                    <th class="row-idx">#</th>
                    <th data-col="1">Ref ID</th>
                    <th data-col="2">Client Name</th>
                    <th data-col="3">Email</th>
                    <th data-col="4">Phone</th>
                    <th data-col="5">Submitted Date &amp; Time</th>
                    <th data-col="6">Project Brief</th>
                    <th data-col="7">Attachment</th>
                    <th data-col="8">Status</th>
                </tr>
                </thead>
                <tbody>
                <c:forEach items="${rows}" var="r" varStatus="st">
                    <tr class="js-sheet-data-row" data-status="<c:out value='${r.status}' />">
                        <td class="row-idx"><c:out value="${st.count}" /></td>
                        <td><c:out value="${r.referenceId}" /></td>
                        <td><c:out value="${r.name}" /></td>
                        <td><c:out value="${r.email}" /></td>
                        <td><c:out value="${r.phone}" /></td>
                        <td><c:out value="${r.createdAtFormatted}" /></td>
                        <td><c:out value="${r.projectBrief}" /></td>
                        <td><c:out value="${empty r.attachmentOriginalName ? 'None' : r.attachmentOriginalName}" /></td>
                        <td><c:out value="${r.status}" /></td>
                    </tr>
                </c:forEach>
                <c:if test="${empty rows}">
                    <tr class="js-empty-sheet-row">
                        <td class="row-idx">1</td>
                        <td colspan="8" class="empty-cell">No consultation records found in the database yet. Once a client submits Book Free Consultation, rows appear here automatically.</td>
                    </tr>
                </c:if>
                </tbody>
            </c:when>
            <c:otherwise>
                <thead>
                <tr class="col-letters">
                    <th></th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th><th>F</th><th>G</th><th>H</th><th>I</th><th>J</th><th>K</th>
                </tr>
                <tr class="col-headers">
                    <th class="row-idx">#</th>
                    <th data-col="1">App Ref</th>
                    <th data-col="2">Role</th>
                    <th data-col="3">Full Name</th>
                    <th data-col="4">Email</th>
                    <th data-col="5">Mobile Number</th>
                    <th data-col="6">Degree</th>
                    <th data-col="7">College Name</th>
                    <th data-col="8">Experience</th>
                    <th data-col="9">Resume File</th>
                    <th data-col="10">Status</th>
                    <th data-col="11">Submitted Date &amp; Time</th>
                </tr>
                </thead>
                <tbody>
                <c:forEach items="${rows}" var="r" varStatus="st">
                    <tr class="js-sheet-data-row" data-status="<c:out value='${r.status}' />">
                        <td class="row-idx"><c:out value="${st.count}" /></td>
                        <td><c:out value="${r.applicationRef}" /></td>
                        <td><c:out value="${r.jobTitle}" /></td>
                        <td><c:out value="${r.fullName}" /></td>
                        <td><c:out value="${r.email}" /></td>
                        <td><c:out value="${r.phone}" /></td>
                        <td><c:out value="${r.degree}" /></td>
                        <td><c:out value="${r.collegeName}" /></td>
                        <td><c:out value="${r.experience}" /></td>
                        <td><c:out value="${empty r.resumeOriginalName ? 'None' : r.resumeOriginalName}" /></td>
                        <td><c:out value="${r.status}" /></td>
                        <td><c:out value="${r.createdAtFormatted}" /></td>
                    </tr>
                </c:forEach>
                <c:if test="${empty rows}">
                    <tr class="js-empty-sheet-row">
                        <td class="row-idx">1</td>
                        <td colspan="11" class="empty-cell">No candidate job applications found in the database yet. Once a candidate applies, rows appear here automatically.</td>
                    </tr>
                </c:if>
                </tbody>
            </c:otherwise>
        </c:choose>
    </table>
</div>

<script>
    (function () {
        var table = document.getElementById('liveSpreadsheetTable');
        var tbody = table.querySelector('tbody');
        var allRows = Array.from(tbody.querySelectorAll('tr.js-sheet-data-row'));
        var searchInput = document.getElementById('sheetSearchInput');
        var statusSelect = document.getElementById('sheetStatusFilter');
        var resetBtn = document.getElementById('resetSheetFilter');
        var badge = document.getElementById('sheetCountBadge');
        var cellRefEl = document.getElementById('activeCellRef');
        var formulaEl = document.getElementById('activeFormulaVal');
        var copyBtn = document.getElementById('copyAllBtn');
        var gsheetDirectBtn = document.getElementById('openGsheetDirectBtn');
        var printBtn = document.getElementById('printSheetBtn');
        var toast = document.getElementById('copyToast');
        var csrfToken = '<c:out value="${_csrf.token}" />';
        var sheetTarget = '<c:out value="${sheetTarget}" />';

        var statuses = {};
        allRows.forEach(function (tr) {
            var st = (tr.getAttribute('data-status') || '').trim();
            if (st) statuses[st] = true;
        });
        Object.keys(statuses).sort().forEach(function (st) {
            var opt = document.createElement('option');
            opt.value = st;
            opt.textContent = st;
            statusSelect.appendChild(opt);
        });

        function applyFilter() {
            var q = (searchInput.value || '').trim().toLowerCase();
            var st = statusSelect.value || '';
            var shown = 0;
            allRows.forEach(function (tr) {
                var rowStatus = (tr.getAttribute('data-status') || '').trim();
                var text = (tr.innerText || '').toLowerCase();
                var ok = (!st || rowStatus === st) && (!q || text.indexOf(q) !== -1);
                tr.hidden = !ok;
                if (ok) {
                    shown++;
                    var idxCell = tr.querySelector('.row-idx');
                    if (idxCell) idxCell.textContent = String(shown);
                }
            });
            badge.textContent = 'Showing ' + shown + ' of ' + allRows.length + ' rows';
        }

        searchInput.addEventListener('input', applyFilter);
        statusSelect.addEventListener('change', applyFilter);
        resetBtn.addEventListener('click', function () {
            searchInput.value = '';
            statusSelect.value = '';
            applyFilter();
        });
        applyFilter();

        var sortDir = 1;
        var lastCol = -1;
        table.querySelectorAll('thead tr.col-headers th[data-col]').forEach(function (th) {
            th.addEventListener('click', function () {
                var colIdx = parseInt(th.getAttribute('data-col'), 10);
                if (lastCol === colIdx) sortDir = -sortDir; else { sortDir = 1; lastCol = colIdx; }
                allRows.sort(function (a, b) {
                    var va = (a.children[colIdx] && a.children[colIdx].innerText || '').trim().toLowerCase();
                    var vb = (b.children[colIdx] && b.children[colIdx].innerText || '').trim().toLowerCase();
                    return va.localeCompare(vb, undefined, { numeric: true }) * sortDir;
                });
                allRows.forEach(function (r) { tbody.appendChild(r); });
                applyFilter();
            });
        });

        tbody.addEventListener('click', function (e) {
            var td = e.target.closest('td');
            if (!td || td.classList.contains('row-idx') || td.classList.contains('empty-cell')) return;
            var prev = tbody.querySelector('td.is-active');
            if (prev) prev.classList.remove('is-active');
            td.classList.add('is-active');
            var colIdx = Array.from(td.parentNode.children).indexOf(td);
            var colLetter = String.fromCharCode(64 + colIdx);
            var rowNum = (td.parentNode.querySelector('.row-idx') || {}).textContent || '1';
            cellRefEl.textContent = colLetter + rowNum;
            formulaEl.textContent = td.innerText || '';
        });

        function copyFilteredRows() {
            var headerRow = Array.from(table.querySelectorAll('thead tr.col-headers th')).slice(1).map(function (th) {
                return (th.innerText || '').replace(/[\t\r\n]+/g, ' ').trim();
            }).join('\t');
            var bodyRows = allRows.filter(function (tr) { return !tr.hidden; }).map(function (tr) {
                return Array.from(tr.children).slice(1).map(function (td) {
                    return (td.innerText || '').replace(/[\t\r\n]+/g, ' ').trim();
                }).join('\t');
            });
            var tsv = [headerRow].concat(bodyRows).join('\n');
            var ta = document.createElement('textarea');
            ta.value = tsv;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(tsv).catch(function () {});
            }
            toast.style.display = 'inline-block';
            setTimeout(function () { toast.style.display = 'none'; }, 4000);
        }

        if (copyBtn) copyBtn.addEventListener('click', copyFilteredRows);
        if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
        if (gsheetDirectBtn) {
            gsheetDirectBtn.addEventListener('click', function () {
                copyFilteredRows();
                fetch('${pageContext.request.contextPath}/jsp/admin/google-sheets/sync?target=' + encodeURIComponent(sheetTarget), {
                    method: 'POST',
                    headers: { 'X-CSRF-TOKEN': csrfToken }
                }).then(function (r) {
                    return r.ok ? r.json() : { synced: false };
                }).then(function (res) {
                    if (res && res.synced && res.sheetUrl) {
                        window.location.href = res.sheetUrl;
                    }
                }).catch(function () {});
            });
        }
    })();
</script>
</body>
</html>
