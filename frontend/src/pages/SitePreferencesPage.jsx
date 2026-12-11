import React from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import { usePrivacyPreferences } from '../context/PrivacyStateContext';

export default function SitePreferencesPage() {
  const { preferences, openModal, acceptAll, rejectNonEssential } = usePrivacyPreferences();

  return (
    <div className="sen-page">
      <SeoHead
        title="Cookie Policy | Senchola Technology Solutions"
        description="Learn how Senchola Technology Solutions uses strictly necessary, functional, analytics, and marketing cookies and manage your preferences."
        canonicalPath="/cookie-policy"
      />

      <section className="sen-subpage-hero">
        <div className="sen-container">
          <nav className="sen-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <span>Cookie Policy</span>
          </nav>
          <h1>Cookie Policy</h1>
          <p>Transparent cookie governance, HttpOnly session security, and user-controlled consent preferences.</p>
        </div>
      </section>

      <section className="sen-subpage-body">
        <div className="sen-container">
          <div className="sen-prose-block">
          <div className="sen-info-card sen-hover-card" style={{ marginBottom: '28px' }} data-reveal data-reveal-dir="up">
            <h2>Your Current Cookie Settings</h2>
            <p>
              <strong>Strictly Necessary:</strong> Enabled (Required) | <strong>Functional:</strong>{' '}
              {preferences.functional ? 'Enabled' : 'Disabled'} | <strong>Analytics:</strong>{' '}
              {preferences.analytics ? 'Enabled' : 'Disabled'} | <strong>Marketing:</strong>{' '}
              {preferences.marketing ? 'Enabled' : 'Disabled'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button type="button" className="sen-btn sen-btn-primary" onClick={openModal}>
                Customize Cookie Preferences
              </button>
              <button type="button" className="sen-btn sen-btn-secondary" onClick={acceptAll}>
                Accept All
              </button>
              <button type="button" className="sen-btn sen-btn-secondary" onClick={rejectNonEssential}>
                Reject Non-Essential
              </button>
            </div>
          </div>

          <div data-reveal>
            <h3>1. Strictly Necessary Cookies</h3>
          <p>
            Used by Spring Security, API Gateway session affinity, and CSRF protection (`XSRF-TOKEN`, `JSESSIONID`,
            `senchola_consent`). These cookies cannot be switched off because core security and form protections depend
            on them.
          </p>

          <h3>2. Functional Cookies</h3>
          <p>Store non-sensitive user preferences such as consultation draft state and regional navigation preferences.</p>

          <h3>3. Analytics &amp; Performance Cookies</h3>
          <p>
            Measure aggregate page latency, load-balanced API response health, and user journeys only when explicitly
            consented.
          </p>

          <h3>4. Managing Cookies in Your Browser</h3>
          <p>
            You may modify your preferences anytime using the &ldquo;Cookie Settings&rdquo; button in our footer or via
            your browser privacy controls.
          </p>
          </div>
          </div>
        </div>
      </section>
    </div>
  );
}
