import React from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import { useLiveJobOpenings } from '../hooks/useLiveJobOpenings';

export default function CareerPage() {
  const jobs = useLiveJobOpenings();

  const jobSchema = jobs.map((job) => ({
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    employmentType: 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Senchola Technology Solutions',
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Bangalore',
        addressCountry: 'IN',
      },
    },
  }));

  return (
    <div className="sen-page">
      <SeoHead
        title="Careers & Current Openings | Senchola Technology Solutions"
        description="Join Senchola Technology Solutions & Make A Difference. Explore Java Developer, Software Engineer, UI/UX Designer, WordPress, Digital Marketing, and SEO roles."
        canonicalPath="/career"
        schemaData={jobSchema}
      />

      <section className="sen-page-banner">
        <div className="sen-container">
          <nav className="sen-breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Career</span>
          </nav>
          <h1>Join Senchola Technology &amp; Make A Difference</h1>
          <p>Explore current openings across Java Full Stack, Frontend/Backend Engineering, UI/UX, and Digital Marketing.</p>
        </div>
      </section>

      <section className="sen-section">
        <div className="sen-container">
          <div className="sen-section-header" data-reveal>
            <h2>Current Openings ({jobs.length})</h2>
            <p>Select any open position to apply directly through our careers portal.</p>
          </div>

          <div className="sen-card-grid-2">
            {jobs.map((job, idx) => (
              <article
                key={job.id}
                className="sen-info-card sen-job-card sen-hover-card"
                data-reveal
                data-reveal-dir={idx % 2 === 0 ? 'left' : 'right'}
              >
                <span className="sen-tag">{job.department}</span>
                <h3>{job.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--sen-muted)' }}>
                  {job.location} · {job.employmentType}
                </p>
                <p>{job.description}</p>
                <Link
                  to={`/job-application?role=${encodeURIComponent(job.title)}`}
                  className="sen-btn sen-btn-secondary"
                >
                  Apply for this Role
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
