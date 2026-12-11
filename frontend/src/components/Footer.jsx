import React from 'react';
import { Link } from 'react-router-dom';
import { FOOTER_COLUMNS, OFFICE_LOCATIONS } from '../data/homeData';
import { usePrivacyPreferences } from '../context/PrivacyStateContext';
import { getBackendUrl } from '../services/apiClient';

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/sencholatechnologysolutions',
    svg: (
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
    ),
  },
  {
    name: 'Twitter',
    href: 'https://twitter.com/senchola',
    svg: (
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/senchola-technology-solutions/',
    svg: (
      <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/senchola_technologies/',
    svg: (
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    ),
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@sencholatechnology',
    svg: (
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    ),
  },
];

export default function Footer() {
  const { openModal } = usePrivacyPreferences();

  return (
    <footer className="sen-footer">
      <div className="sen-container">
        <div className="sen-footer-top">
          <div className="sen-footer-brand" data-reveal data-reveal-dir="left">
            <Link
              to="/"
              className="sen-footer-logo-wrap"
              aria-label="Senchola Technology Solutions Home"
              onClick={() => typeof window !== 'undefined' && window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <img
                src="/media/2023/03/footer-logo.png"
                alt="Senchola Technology Solutions"
                className="sen-footer-logo"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </Link>
            <p className="sen-footer-tagline">
              We help ambitious companies scale through our exclusive global network of software engineering talent,
              outsourcing services, and digital transformation solutions.
            </p>
            <div className="sen-footer-addresses">
              {OFFICE_LOCATIONS.map((loc) => (
                <p key={loc.city}>
                  <strong>{loc.city}:</strong> {loc.displayAddress}
                  {loc.mapUrl && (
                    <>
                      {' '}
                      (
                      <a href={loc.mapUrl} target="_blank" rel="noopener noreferrer">
                        View Map ↗
                      </a>
                      )
                    </>
                  )}
                </p>
              ))}
              <p>
                <strong>Email:</strong> <a href="mailto:hr@senchola.com">hr@senchola.com</a> |{' '}
                <strong>Tel:</strong> <a href="tel:+914313587395">+91 431 358 7395</a>
              </p>
            </div>
            <div className="sen-social-row" aria-label="Social Media">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sen-social-btn"
                  aria-label={s.name}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    {s.svg}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="sen-footer-columns" data-reveal data-reveal-dir="right">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading} className="sen-footer-col">
                <h3>{col.heading}</h3>
                <ul>
                  {col.links.map((lnk) => (
                    <li key={lnk.label}>
                      <Link to={lnk.path}>{lnk.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="sen-footer-bottom">
          <p>Copyright © 2026 Senchola Technology Solutions. All rights reserved.</p>
          <div className="sen-footer-legal-links">
            <Link to="/site-view">Site View</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/cookie-policy">Cookie Policy</Link>
            <Link to="/refund-policy">Refund Policy</Link>
            <button type="button" className="sen-link-button" onClick={openModal}>
              Cookie Settings
            </button>
            <a href={getBackendUrl('/jsp/admin/dashboard')} target="_blank" rel="noopener noreferrer">
              Admin Portal (JSP)
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
