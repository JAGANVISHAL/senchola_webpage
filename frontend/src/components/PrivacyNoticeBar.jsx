import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePrivacyPreferences } from '../context/PrivacyStateContext';

export default function PrivacyNoticeBar({ canShowPrompt = true }) {
  const {
    mounted,
    preferences,
    showBanner,
    showModal,
    openModal,
    closeModal,
    acceptAll,
    rejectNonEssential,
    saveCustom,
  } = usePrivacyPreferences();

  const [draft, setDraft] = useState({
    necessary: true,
    functional: true,
    analytics: true,
    marketing: false,
  });

  useEffect(() => {
    if (preferences.consentedAt) {
      setDraft(preferences);
    } else {
      setDraft({
        necessary: true,
        functional: true,
        analytics: true,
        marketing: false,
      });
    }
  }, [preferences, showModal, showBanner]);

  const { pathname } = useLocation();
  const onPolicyPage = pathname === '/cookie-policy' || pathname === '/privacy-policy';
  const showPromptDialog = mounted && ((showBanner && canShowPrompt && !onPolicyPage) || showModal);
  const isInitialGate = showBanner && !showModal;

  if (!showPromptDialog) return null;

  return (
    <div
      className="sen-modal-backdrop sen-privacy-gate-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="sen-modal sen-privacy-gate">
        <div className="sen-modal-header sen-privacy-gate-header">
          <div>
            <span className="sen-privacy-gate-badge">
              {isInitialGate ? 'Before You Explore Senchola' : 'Privacy Controls'}
            </span>
            <h2 id="privacy-modal-title">Cookie Suggestion &amp; Preferences</h2>
          </div>
          {!isInitialGate && (
            <button type="button" className="sen-modal-close" onClick={closeModal} aria-label="Close">
              ×
            </button>
          )}
        </div>

        <div className="sen-modal-body">
          <p className="sen-privacy-gate-intro">
            Welcome to Senchola Technology Solutions. We recommend enabling Essential and Analytics cookies for the
            smoothest site experience, faster consultation form state retention, and service insights. Choose your
            preference below before browsing — see our{' '}
            <Link to="/cookie-policy" onClick={closeModal}>
              Cookie Policy
            </Link>{' '}
            and{' '}
            <Link to="/privacy-policy" onClick={closeModal}>
              Privacy Policy
            </Link>
            .
          </p>

          <label className="sen-privacy-option">
            <div>
              <strong>Strictly Necessary Cookies (Always Active)</strong>
              <span>Required for security headers, CSRF protection, and load-balanced session routing.</span>
            </div>
            <input type="checkbox" checked disabled />
          </label>

          <label className="sen-privacy-option">
            <div>
              <strong>Functional Cookies (Recommended)</strong>
              <span>Remembers consultation form progress and UI navigation preferences.</span>
            </div>
            <input
              type="checkbox"
              checked={draft.functional}
              onChange={(e) => setDraft({ ...draft, functional: e.target.checked })}
            />
          </label>

          <label className="sen-privacy-option">
            <div>
              <strong>Analytics &amp; Performance Cookies (Recommended)</strong>
              <span>Helps us measure page smoothness and service interest cleanly without selling personal data.</span>
            </div>
            <input
              type="checkbox"
              checked={draft.analytics}
              onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })}
            />
          </label>

          <label className="sen-privacy-option">
            <div>
              <strong>Marketing Cookies (Optional)</strong>
              <span>Used only if you opt in to campaign attribution tracking.</span>
            </div>
            <input
              type="checkbox"
              checked={draft.marketing}
              onChange={(e) => setDraft({ ...draft, marketing: e.target.checked })}
            />
          </label>
        </div>

        <div className="sen-modal-footer sen-privacy-gate-footer">
          <button type="button" className="sen-btn sen-btn-secondary" onClick={rejectNonEssential}>
            Essential Only
          </button>
          <button type="button" className="sen-btn sen-btn-secondary" onClick={() => saveCustom(draft)}>
            Save Selection
          </button>
          <button type="button" className="sen-btn sen-btn-primary" onClick={acceptAll}>
            Accept All Cookies
          </button>
        </div>
      </div>
    </div>
  );
}
