import React, { useRef, useState } from 'react';
import { getBackendUnavailableMessage, submitConsultation } from '../services/apiClient';

const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'txt', 'png', 'jpg', 'jpeg', 'zip'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export default function ConsultationForm({ id = 'consultation' }) {
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    projectBrief: '',
    acceptedPolicies: true,
  });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState(null);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!form.projectBrief.trim() || form.projectBrief.trim().length < 10) {
      nextErrors.projectBrief = 'Please share a brief overview of your project (minimum 10 characters).';
    }
    if (file) {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        nextErrors.file = `Allowed file types: ${ALLOWED_EXTENSIONS.join(', ')}`;
      } else if (file.size > MAX_FILE_BYTES) {
        nextErrors.file = 'File size must not exceed 5 MB.';
      }
    }
    if (!form.acceptedPolicies) {
      nextErrors.acceptedPolicies = 'Please acknowledge our Privacy & Refund Policies.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState(null);
    if (!validate()) return;

    setSubmitting(true);
    const payload = new FormData();
    payload.append('name', form.name.trim());
    payload.append('email', form.email.trim());
    payload.append('phone', form.phone.trim());
    payload.append('projectBrief', form.projectBrief.trim());
    if (file) payload.append('attachment', file);

    try {
      const result = await submitConsultation(payload);
      setSubmitState({
        ok: true,
        mode: 'backend',
        message:
          result?.message ||
          `Thank you, ${form.name.trim()}! Your consultation request (Ref #${result?.referenceId || 'SC-NEW'}) has been saved securely. Our team will respond within 8 business hours.`,
      });
      setForm({ name: '', email: '', phone: '', projectBrief: '', acceptedPolicies: true });
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      if (err && !err.isBackendUnavailable) {
        setSubmitState({
          ok: false,
          mode: 'error',
          message: err.message || 'Unable to submit consultation request. Please check your details.',
        });
      } else {
        setSubmitState({
          ok: true,
          mode: 'frontend-only',
          message: getBackendUnavailableMessage(
            'Validation passed! Note: The Spring Boot API Gateway (:8080) is not currently reachable in this browser preview, so this submission was validated locally only and not persisted to the database.',
            'Validation passed, but the backend API server is temporarily unreachable. Please retry in a few moments so your consultation is saved.'
          ),
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id={id} className="sen-consultation-section">
      <div className="sen-container sen-consultation-grid">
        <div className="sen-consultation-info" data-reveal data-reveal-dir="left">
          <span className="sen-eyebrow">Guaranteed response within 8 business hours.</span>
          <h2>Book Free Consultation</h2>
          <p className="sen-consultation-lead">
            Share your requirements and speak directly with our Java Full Stack, ReactJS, Cloud, and AI architects.
          </p>

          <div className="sen-process-steps">
            <div className="sen-process-item">
              <span className="sen-step-badge">1</span>
              <div>
                <h3>Fill up your details</h3>
                <p>Get Custom Solutions, Recommendations, Estimates.</p>
              </div>
            </div>
            <div className="sen-process-item">
              <span className="sen-step-badge">2</span>
              <div>
                <h3>What&apos;s next?</h3>
                <p>One of our Account Managers will contact you shortly</p>
              </div>
            </div>
          </div>
        </div>

        <form className="sen-consultation-form" onSubmit={handleSubmit} noValidate data-reveal data-reveal-dir="right">
          <div className="sen-form-row">
            <div className="sen-field">
              <label htmlFor={`${id}-name`}>Name *</label>
              <input
                id={`${id}-name`}
                type="text"
                placeholder="e.g.Jagan Vishal"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && <span className="sen-error">{errors.name}</span>}
            </div>

            <div className="sen-field">
              <label htmlFor={`${id}-email`}>Email Address *</label>
              <input
                id={`${id}-email`}
                type="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <span className="sen-error">{errors.email}</span>}
            </div>
          </div>

          <div className="sen-field">
            <label htmlFor={`${id}-phone`}>Phone number *</label>
            <input
              id={`${id}-phone`}
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <span className="sen-error">{errors.phone}</span>}
          </div>

          <div className="sen-field">
            <label htmlFor={`${id}-brief`}>Project Brief *</label>
            <textarea
              id={`${id}-brief`}
              rows="4"
              placeholder="Tell us about your project goals, timeline, and required technologies..."
              value={form.projectBrief}
              onChange={(e) => setForm({ ...form, projectBrief: e.target.value })}
              aria-invalid={Boolean(errors.projectBrief)}
            />
            {errors.projectBrief && <span className="sen-error">{errors.projectBrief}</span>}
          </div>

          <div className="sen-field">
            <label htmlFor={`${id}-file`}>File upload (RFP / Specs, max 5 MB)</label>
            <input
              ref={fileInputRef}
              id={`${id}-file`}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file && <small className="sen-file-name">Selected: {file.name}</small>}
            {errors.file && <span className="sen-error">{errors.file}</span>}
          </div>

          <label className="sen-checkbox-row">
            <input
              type="checkbox"
              checked={form.acceptedPolicies}
              onChange={(e) => setForm({ ...form, acceptedPolicies: e.target.checked })}
            />
            <span>I agree to the Privacy Policy, Cookie Policy, and Refund &amp; Cancellation Policy.</span>
          </label>
          {errors.acceptedPolicies && <span className="sen-error">{errors.acceptedPolicies}</span>}

          <button type="submit" className="sen-btn sen-btn-primary sen-btn-block" disabled={submitting}>
            {submitting ? 'Submitting Consultation...' : 'Submit Consultation Request'}
          </button>

          {submitState && (
            <div
              role="status"
              className={`sen-form-alert ${
                submitState.mode === 'backend'
                  ? 'is-success'
                  : submitState.mode === 'error'
                    ? 'is-error'
                    : 'is-info'
              }`}
            >
              {submitState.message}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
