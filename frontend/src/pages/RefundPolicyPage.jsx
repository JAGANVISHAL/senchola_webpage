import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import { getBackendUnavailableMessage, submitRefundRequest } from '../services/apiClient';

export default function RefundPolicyPage() {
  const [form, setForm] = useState({
    clientName: '',
    email: '',
    invoiceNumber: '',
    engagementType: 'Milestone Software Development',
    reason: '',
  });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (!form.clientName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || !form.invoiceNumber.trim() || form.reason.trim().length < 10) {
      setStatus({ kind: 'error', message: 'Please fill in all fields (Invoice/Contract ID and reason min 10 chars).' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitRefundRequest(form);
      setStatus({
        kind: 'success',
        message:
          res?.message ||
          `Refund request logged (Ticket #${res?.ticketId || 'RF-NEW'}). Our Finance & Account team will respond within 3 business days.`,
      });
      setForm({ clientName: '', email: '', invoiceNumber: '', engagementType: 'Milestone Software Development', reason: '' });
    } catch (err) {
      if (err && !err.isBackendUnavailable) {
        setStatus({
          kind: 'error',
          message: err.message || 'Unable to submit refund request. Please check your details.',
        });
      } else {
        setStatus({
          kind: 'info',
          message: getBackendUnavailableMessage(
            'Validation passed! Note: Spring Boot Inquiry Service (:8080) is not running in this standalone preview, so this refund request was validated locally only.',
            'Validation passed, but the backend inquiry server is temporarily unreachable. Please retry in a few moments to log your refund ticket.'
          ),
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sen-page">
      <SeoHead
        title="Refund & Cancellation Policy | Senchola Technology Solutions"
        description="Read Senchola Technology Solutions' transparent Refund & Cancellation Policy for software consulting retainers, milestone development, dedicated teams, and SaaS packages."
        canonicalPath="/refund-policy"
      />

      <section className="sen-subpage-hero">
        <div className="sen-container">
          <nav className="sen-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <span>Refund &amp; Cancellation Policy</span>
          </nav>
          <h1>Refund &amp; Cancellation Policy</h1>
          <p>Fair, transparent billing and milestone refund protections for all consulting and engineering clients.</p>
        </div>
      </section>

      <section className="sen-subpage-body">
        <div className="sen-container sen-consultation-grid">
          <div className="sen-prose-block" data-reveal data-reveal-dir="left">
            <h2>1. Consultation &amp; Discovery Retainers</h2>
            <p>
              Pre-paid discovery workshops or fixed-scope consulting retainers are 100% refundable if cancelled at least
              48 hours before kickoff. Once discovery deliverables have been shared, fees for completed hours are
              deducted pro-rata and any unused retainer balance is refunded within 7–10 business days.
            </p>

            <h2>2. Milestone-Based Software Development</h2>
            <p>
              Payments are tied to agreed sprint/milestone sign-offs. If Senchola fails to deliver an approved milestone
              specification after a 10-business-day cure period, the client is eligible for a full refund of the
              undelivered milestone payment.
            </p>

            <h2>3. Dedicated Teams &amp; Staff Augmentation</h2>
            <p>
              Monthly dedicated team engagements may be scaled down or cancelled with 15 days&apos; prior written notice.
              Any pre-billed, unutilized full calendar days beyond the notice period are refunded or credited at the
              client&apos;s choice.
            </p>

            <h2>4. Non-Refundable Items</h2>
            <p>
              Third-party cloud infrastructure pass-through charges (AWS, Azure, GCP), domain registrations, and
              approved/signed-off source code deliveries already transferred to the client repository are non-refundable.
            </p>

            <h2>5. Processing Timeline &amp; Escalation</h2>
            <p>
              Approved refunds are issued back to the original payment method within 7–10 business days. For urgent
              billing inquiries, write to <a href="mailto:Sales@senchola.com">Sales@senchola.com</a>.
            </p>
          </div>

          <form className="sen-consultation-form" onSubmit={handleSubmit} noValidate data-reveal data-reveal-dir="right">
            <h2>Submit a Refund / Cancellation Request</h2>
            <div className="sen-field">
              <label htmlFor="rf-name">Client / Company Name *</label>
              <input
                id="rf-name"
                type="text"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              />
            </div>
            <div className="sen-field">
              <label htmlFor="rf-email">Billing Email *</label>
              <input
                id="rf-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="sen-field">
              <label htmlFor="rf-inv">Invoice / Contract Reference *</label>
              <input
                id="rf-inv"
                type="text"
                placeholder="e.g. INV-2026-0142"
                value={form.invoiceNumber}
                onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })}
              />
            </div>
            <div className="sen-field">
              <label htmlFor="rf-type">Engagement Type *</label>
              <select
                id="rf-type"
                value={form.engagementType}
                onChange={(e) => setForm({ ...form, engagementType: e.target.value })}
              >
                <option>Milestone Software Development</option>
                <option>Dedicated Software Team</option>
                <option>Discovery &amp; Consulting Retainer</option>
                <option>Managed Cloud / Support</option>
              </select>
            </div>
            <div className="sen-field">
              <label htmlFor="rf-reason">Reason &amp; Details *</label>
              <textarea
                id="rf-reason"
                rows="4"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
              />
            </div>
            <button type="submit" className="sen-btn sen-btn-primary sen-btn-block" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Refund Request'}
            </button>
            {status && (
              <div
                role="status"
                className={`sen-form-alert ${
                  status.kind === 'success' ? 'is-success' : status.kind === 'error' ? 'is-error' : 'is-info'
                }`}
              >
                {status.message}
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
