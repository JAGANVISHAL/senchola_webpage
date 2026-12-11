import React from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import ConsultationForm from '../components/ConsultationForm';
import { OFFICE_LOCATIONS } from '../data/homeData';

export default function ContactPage() {
  const trichyOffice = OFFICE_LOCATIONS.find((o) => o.city === 'Trichy');

  return (
    <div className="sen-page">
      <SeoHead
        title="Contact Us | Senchola Technology Solutions"
        description="Contact Senchola Technology Solutions in Bangalore, New Delhi, or Trichy. Call +91 431 358 7395 or book a free software engineering consultation."
        canonicalPath="/contact"
      />

      <section className="sen-subpage-hero">
        <div className="sen-container">
          <nav className="sen-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <span>Contact</span>
          </nav>
          <h1>Contact Senchola Technology Solutions</h1>
          <p>Reach our engineering consulting teams in Bangalore, New Delhi, or Trichy, or schedule a 30-minute discovery call.</p>
        </div>
      </section>

      <section className="sen-subpage-body">
        <div className="sen-container sen-card-grid">
          <div className="sen-info-card sen-hover-card" data-reveal data-reveal-dir="left">
            <h3>Phone Numbers</h3>
            <p>
              <a href="tel:+914313587395">+91 431 358 7395</a>
              <br />
              <a href="tel:+917200600962">+91 72006 00962</a>
            </p>
          </div>

          <div className="sen-info-card sen-hover-card" data-reveal data-reveal-dir="up">
            <h3>Email &amp; Office Locations</h3>
            <p>
              <a href="mailto:Sales@senchola.com">Sales@senchola.com</a>
              {OFFICE_LOCATIONS.map((loc) => (
                <React.Fragment key={loc.city}>
                  <br />
                  <strong>{loc.city}:</strong> {loc.displayAddress}
                  {loc.mapUrl && (
                    <>
                      {' '}
                      <a href={loc.mapUrl} target="_blank" rel="noopener noreferrer">
                        (View on Map ↗)
                      </a>
                    </>
                  )}
                </React.Fragment>
              ))}
            </p>
          </div>

          <div className="sen-info-card sen-hover-card" data-reveal data-reveal-dir="right">
            <h3>Schedule a Meeting</h3>
            <p>Book a 30-minute consultation directly with our technical solutions team.</p>
            <a
              href="https://calendly.com/ben-ajung/30min?back=1&month=2024-05"
              target="_blank"
              rel="noopener noreferrer"
              className="sen-btn sen-btn-primary"
            >
              Schedule 30 Minute Meeting
            </a>
          </div>
        </div>

        {trichyOffice && (
          <div className="sen-container">
            <div className="sen-map-card" data-reveal>
              <div className="sen-map-header">
                <div>
                  <h2>Trichy Office Map Location</h2>
                  <p>{trichyOffice.displayAddress}</p>
                </div>
                <a
                  href={trichyOffice.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sen-btn sen-btn-primary"
                >
                  Open in Google Maps ↗
                </a>
              </div>
              <iframe
                title="Senchola Technology Solutions Trichy Office Map"
                src={trichyOffice.embedUrl}
                className="sen-map-frame"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        )}
      </section>

      <ConsultationForm id="consultation" />
    </div>
  );
}
