import React from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import ConsultationForm from '../components/ConsultationForm';

const CORE_VALUES = [
  {
    title: 'Engineering Excellence',
    desc: 'We uphold strict Java, Spring Boot, ReactJS, QA, and DevOps standards across every delivery.',
    img: '/media/2024/04/MLOps-Consulting.png',
  },
  {
    title: 'Data-Driven Transparency',
    desc: 'Clear sprint reporting, CI/CD visibility, and honest timelines at every project milestone.',
    img: '/media/2024/04/BI-Implementation.png',
  },
  {
    title: 'Quality & Security First',
    desc: 'Automated testing, OWASP security reviews, and rigorous code audits protect client IP.',
    img: '/media/2024/04/Hire-Software-QA.png',
  },
  {
    title: 'Collaborative Teams',
    desc: 'Dedicated engineering squads integrated seamlessly into your product roadmap.',
    img: '/media/2024/04/Testing-Teams.png',
  },
];

export default function CompanyPage() {
  return (
    <div className="sen-page">
      <SeoHead
        title="About Us | Senchola Technology Solutions"
        description="Senchola is a leading software development company in India with over a decade of experience delivering reliable software engineering solutions worldwide."
        canonicalPath="/company"
      />

      <section className="sen-subpage-hero">
        <div className="sen-container">
          <nav className="sen-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <span>Company</span>
          </nav>
          <h1>We Are India&apos;s Most Trusted Software Development Company</h1>
          <p>
            Senchola is a leading software development company in India, providing high-quality services to clients
            worldwide. With over a decade of experience in the industry, we have developed a strong reputation for
            ourselves as a reliable and trustworthy provider of software development services.
          </p>
        </div>
      </section>

      <section className="sen-subpage-body">
        <div className="sen-container">
          <div className="sen-excellence-grid" style={{ marginBottom: '56px' }}>
            <div data-reveal data-reveal-dir="left">
              <h2>About Senchola Technology Solutions</h2>
              <p>
                We embrace a well-established set of cultural and professional values which represent our highest
                aspirations for how we engage as colleagues, fellows, alumni, partners, and board members.
              </p>
              <p>
                From startups to large enterprises, we architect scalable Java Spring Boot microservices, ReactJS
                applications, cloud-native CI/CD pipelines, and AI/ML platforms.
              </p>
              <Link to="/contact" className="sen-btn sen-btn-primary">
                Contact Us
              </Link>
            </div>
            <div data-reveal data-reveal-dir="right">
              <img
                src="/media/2024/04/about-us.jpg"
                alt="About Senchola Technology Solutions"
                style={{ borderRadius: '14px', width: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          <h2 data-reveal>Our Core Values</h2>
          <div className="sen-card-grid-2" style={{ marginTop: '20px' }}>
            {CORE_VALUES.map((val, idx) => (
              <article
                key={val.title}
                className="sen-info-card sen-hover-card"
                data-reveal
                data-reveal-dir={idx % 2 === 0 ? 'left' : 'right'}
              >
                <img src={val.img} alt={val.title} style={{ height: '56px', marginBottom: '12px' }} loading="lazy" />
                <h3>{val.title}</h3>
                <p style={{ color: '#4b5563', margin: 0 }}>{val.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sen-cta-banner">
        <div className="sen-container sen-cta-banner-inner">
          <div className="sen-cta-copy" data-reveal data-reveal-dir="left">
            <h2>Elevate Operational Efficiency!</h2>
            <p>Streamline workflows for maximized operational productivity.</p>
            <Link to="/contact" className="sen-btn sen-btn-white">
              Contact Us
            </Link>
          </div>
          <div className="sen-cta-media" data-reveal data-reveal-dir="right">
            <img src="/media/2024/03/cta-image.webp" alt="Operational Efficiency" loading="lazy" />
          </div>
        </div>
      </section>

      <ConsultationForm id="consultation" />
    </div>
  );
}
