import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import ConsultationForm from '../components/ConsultationForm';
import InteractiveMarquee from '../components/InteractiveMarquee';
import SencholaRingWidget from '../components/SencholaRingWidget';
import { VIDEO_ASSETS, handleVideoError } from '../config/mediaConfig';
import blogPosts from '../data/blogPosts.json';
import { fetchAllBlogs } from '../services/apiClient';
import {
  HERO_DATA,
  CLIENT_LOGOS,
  ENGINEERING_SERVICES,
  SOLUTIONS_WE_DELIVER,
  EXCELLENCE_BENEFITS,
  AWARDS_AND_CERTIFICATIONS,
  PROJECT_STATS,
  INDUSTRIES,
  AUDIENCE_CARDS,
  HOME_FAQS,
} from '../data/homeData';
import './SencholaHome.css';

function StatCounter({ value }) {
  const match = String(value).match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : '';
  const [display, setDisplay] = useState(value);
  const elRef = useRef(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (target === null || typeof window === 'undefined' || animatedRef.current) return;

    const node = elRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    let rafId = 0;
    const startCountUp = () => {
      if (animatedRef.current) return;
      animatedRef.current = true;
      const duration = 1400;
      const startTime = performance.now();
      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        setDisplay(`${Math.round(eased * target)}${suffix}`);
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setDisplay(value);
        }
      };
      rafId = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startCountUp();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, suffix, value]);

  return (
    <div ref={elRef} className="sen-stat-value">
      {display}
    </div>
  );
}

const RING_LABELS = [
  'PROJECTS EXECUTED SUCCESSFULLY • ',
  'YEARS OF PROVEN EXPERIENCE • ',
  'SPECIALIST ENGINEERING TEAM • ',
];

const EXCELLENCE_ROWS = [
  { id: 'row-1', direction: 'ltr', logos: CLIENT_LOGOS.slice(0, 6) },
  { id: 'row-2', direction: 'rtl', logos: CLIENT_LOGOS.slice(6, 12) },
  { id: 'row-3', direction: 'ltr', logos: [...CLIENT_LOGOS.slice(10, 16), ...CLIENT_LOGOS.slice(0, 2)] },
];

function StatOrbitalRing({ label, uid }) {
  const pathId = `sen-ring-${uid}`;
  return (
    <svg className="sen-stat-orbital" viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <path id={pathId} d="M 80,80 m -60,0 a 60,60 0 1,1 120,0 a 60,60 0 1,1 -120,0" />
      </defs>
      <text className="sen-stat-orbital-text">
        <textPath href={`#${pathId}`} startOffset="0%">
          {label.repeat(2)}
        </textPath>
      </text>
    </svg>
  );
}

const dirForCol3 = (idx) => (idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right');

export default function SencholaHome() {
  const [lockedServiceIdx, setLockedServiceIdx] = useState(null);
  const [hoveredServiceIdx, setHoveredServiceIdx] = useState(-1);
  const [activeIndustryIdx, setActiveIndustryIdx] = useState(null);
  const [lockedFaqIdx, setLockedFaqIdx] = useState(null);
  const [hoveredFaqIdx, setHoveredFaqIdx] = useState(-1);
  const [homeBlogs, setHomeBlogs] = useState(blogPosts);
  const serviceHoverTimerRef = useRef(null);
  const heroSectionRef = useRef(null);
  const heroVideoRef = useRef(null);

  useEffect(() => () => {
    if (serviceHoverTimerRef.current) clearTimeout(serviceHoverTimerRef.current);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return undefined;
    const heroEl = heroSectionRef.current;
    const vidEl = heroVideoRef.current;
    if (!heroEl || !vidEl) return undefined;

    let heroVisible = true;
    const syncHeroVideo = () => {
      if (heroVisible && !document.hidden) {
        vidEl.defaultMuted = true;
        vidEl.muted = true;
        vidEl.play().catch(() => {});
      } else if (!vidEl.paused) {
        vidEl.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        heroVisible = Boolean(entry.isIntersecting);
        syncHeroVideo();
      },
      { threshold: 0 }
    );
    observer.observe(heroEl);
    document.addEventListener('visibilitychange', syncHeroVideo);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncHeroVideo);
    };
  }, []);

  const queueServiceHover = (idx, delayMs) => {
    if (serviceHoverTimerRef.current) {
      clearTimeout(serviceHoverTimerRef.current);
      serviceHoverTimerRef.current = null;
    }
    if (lockedServiceIdx !== null) return;
    serviceHoverTimerRef.current = setTimeout(() => {
      setHoveredServiceIdx(idx);
    }, delayMs);
  };

  useEffect(() => {
    let active = true;
    fetchAllBlogs()
      .then((remote) => {
        if (active && Array.isArray(remote) && remote.length > 0) {
          setHomeBlogs(remote);
        }
      })
      .catch(() => {
        // Local dataset fallback already loaded
      });
    return () => {
      active = false;
    };
  }, []);

  const activeServiceIdx = lockedServiceIdx !== null ? lockedServiceIdx : hoveredServiceIdx;
  const openFaqIdx = lockedFaqIdx !== null ? lockedFaqIdx : hoveredFaqIdx;

  const handleServiceClick = (idx) => {
    if (lockedServiceIdx === null) {
      setLockedServiceIdx(idx);
    } else {
      setLockedServiceIdx(null);
      setHoveredServiceIdx(idx === lockedServiceIdx ? -1 : idx);
    }
  };

  const handleFaqClick = (idx) => {
    if (lockedFaqIdx === null) {
      setLockedFaqIdx(idx);
    } else {
      setLockedFaqIdx(null);
      setHoveredFaqIdx(idx === lockedFaqIdx ? -1 : idx);
    }
  };

  const renderClientLogoTile = (client, keyPrefix, className, isDuplicate = false) => {
    const content = <img src={client.src} alt={isDuplicate ? '' : client.name} loading="lazy" decoding="async" />;
    if (client.url) {
      return (
        <a
          key={`${keyPrefix}-${client.name}`}
          href={client.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${className} is-linked`}
          aria-hidden={isDuplicate ? 'true' : undefined}
          tabIndex={isDuplicate ? -1 : undefined}
          aria-label={isDuplicate ? undefined : `${client.name} — Visit official website`}
          title={`${client.name} — Visit official website`}
        >
          {content}
        </a>
      );
    }
    return (
      <div
        key={`${keyPrefix}-${client.name}`}
        className={className}
        aria-hidden={isDuplicate ? 'true' : undefined}
        title={client.name}
      >
        {content}
      </div>
    );
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="sen-page">
      <SeoHead
        title="Software Engineering, Consulting & Outsourcing | Senchola Technology Solutions"
        description="Driven by the top 1% of software engineering talent in India, Senchola Technology Solutions delivers robust, scalable, and reliable software product solutions."
        canonicalPath="/"
        schemaData={faqSchema}
      />

      {/* 1. Hero Section */}
      <section className="sen-hero" ref={heroSectionRef}>
        <video
          ref={heroVideoRef}
          className="sen-hero-video"
          src={HERO_DATA.videoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={HERO_DATA.fallbackPoster}
          aria-hidden="true"
          onCanPlay={(e) => {
            e.currentTarget.defaultMuted = true;
            e.currentTarget.muted = true;
            e.currentTarget.play().catch(() => {});
          }}
          onError={(e) => handleVideoError(e.currentTarget, VIDEO_ASSETS.heroBanner.fallbackPath)}
        />
        <div className="sen-hero-overlay" aria-hidden="true" />
        <div className="sen-container">
          <div className="sen-hero-inner">
            <span className="sen-stats-eyebrow">Enterprise Engineering &amp; Digital Solutions</span>
            <h1>{HERO_DATA.heading}</h1>
            <p>{HERO_DATA.description}</p>
            <a href={HERO_DATA.ctaHref} className="sen-btn sen-btn-primary sen-hero-cta">
              {HERO_DATA.ctaText}
            </a>
          </div>
        </div>
      </section>

      {/* 2. Trusted Client Logos */}
      <section className="sen-clients-section" data-reveal>
        <div className="sen-container">
          <div className="sen-divider-title">
            <span className="sen-line" />
            <h2>Trusted by startups and Industries companies</h2>
            <span className="sen-line" />
          </div>
          <InteractiveMarquee
            direction="rtl"
            durationSec={180}
            viewportClassName="sen-marquee-viewport"
            trackClassName="sen-marquee-track is-rtl"
            ariaLabel="Trusted Clients"
          >
            {CLIENT_LOGOS.map((client) => renderClientLogoTile(client, 'a', 'sen-logo-tile', false))}
            {CLIENT_LOGOS.map((client) => renderClientLogoTile(client, 'b', 'sen-logo-tile', true))}
          </InteractiveMarquee>
        </div>
      </section>

      {/* 3. Software Development & Engineering Services */}
      <section className="sen-services-section">
        <div className="sen-container">
          <div className="sen-section-header" data-reveal>
            <h2>Software Development &amp; Engineering Services</h2>
            <p>
              Driven by the top 1% of software engineering talent in India, we deliver robust, scalable, and reliable
              software product solutions to clients across the globe.
            </p>
          </div>

          <div className="sen-services-grid">
            <div className="sen-services-visual" data-reveal data-reveal-dir="left">
              <img
                src="/media/2024/04/drupal.png.webp"
                alt="Software Development & Engineering Services"
                loading="lazy"
                decoding="async"
              />
              <SencholaRingWidget />
            </div>

            <div
              className="sen-accordion"
              role="region"
              aria-label="Engineering Services"
              data-reveal
              data-reveal-dir="right"
              onMouseLeave={() => queueServiceHover(-1, 160)}
            >
              {ENGINEERING_SERVICES.map((service, idx) => {
                const isOpen = activeServiceIdx === idx;
                const isLocked = lockedServiceIdx === idx;
                return (
                  <div
                    key={service.id}
                    className={`sen-accordion-item ${isOpen ? 'is-open' : ''} ${isLocked ? 'is-locked' : ''}`}
                    onMouseEnter={() => queueServiceHover(idx, 125)}
                  >
                    <button
                      type="button"
                      className="sen-accordion-trigger"
                      aria-expanded={isOpen}
                      onClick={() => handleServiceClick(idx)}
                    >
                      <span className="sen-accordion-title-wrap">
                        {service.icon && (
                          <span className="sen-service-icon-badge" aria-hidden="true">
                            <img src={service.icon} alt="" decoding="async" />
                          </span>
                        )}
                        <span>{service.title}</span>
                      </span>
                      <span className="sen-accordion-icon" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    <div className="sen-accordion-collapse" aria-hidden={!isOpen}>
                      <div className="sen-accordion-body">
                        <p>{service.description}</p>
                        <ul className="sen-service-bullets">
                          {service.bullets.map((b) => (
                            <li key={b.label}>
                              <Link to={b.path} className="sen-service-bullet-link" tabIndex={isOpen ? 0 : -1}>
                                {b.icon && <img src={b.icon} alt="" aria-hidden="true" decoding="async" />}
                                <span>{b.label}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <Link to={service.knowMorePath} className="sen-know-more" tabIndex={isOpen ? 0 : -1}>
                          Know More <span className="sen-arrow">→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Discover Digital Excellence CTA */}
      <section className="sen-cta-banner">
        <div className="sen-container sen-cta-banner-inner">
          <div className="sen-cta-copy" data-reveal data-reveal-dir="left">
            <h2>Discover Digital Excellence</h2>
            <p>Explore our digital solutions to help your business stay at the forefront of technology.</p>
            <div className="sen-cta-actions">
              <a href="#consultation" className="sen-btn sen-btn-white">
                Contact Us
              </a>
              <Link to="/page/ci-cd" className="sen-btn sen-btn-outline-white">
                Explore CI/CD &amp; Cloud
              </Link>
            </div>
          </div>
          <div className="sen-cta-media" data-reveal data-reveal-dir="right">
            <img src="/media/2024/05/sen0101-1.png" alt="Senchola Engineering Team" loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      {/* 5. Solutions We Deliver — Cinematic Showcase */}
      <section className="sen-solutions-section">
        <div className="sen-container sen-solutions-stage">
          <div className="sen-solutions-header" data-reveal>
            <div className="sen-section-header">
              <span className="sen-stats-eyebrow">Enterprise Solution Architecture</span>
              <h2>Solutions We Deliver</h2>
              <p>
                We deliver robust, scalable, and reliable software product solutions to clients across the globe driven by
                the top 1% of software engineering talent in India.
              </p>
            </div>
            <div className="sen-solutions-stage-badge" aria-label="9 Core Enterprise Platforms">
              <span className="sen-solutions-stage-dot" aria-hidden="true" />
              <span>
                <strong>0{SOLUTIONS_WE_DELIVER.length}</strong> Enterprise Platforms
              </span>
            </div>
          </div>

          <div className="sen-solutions-grid">
            {SOLUTIONS_WE_DELIVER.map((sol, idx) => {
              const solDir = idx === 3 ? 'up' : [0, 2, 5, 7].includes(idx) ? 'left' : 'right';
              return (
                <Link
                  key={sol.title}
                  to={sol.path}
                  className="sen-solution-card"
                  data-reveal
                  data-reveal-dir={solDir}
                  style={{ '--sol-stagger': `${(idx % 3) * 110}ms` }}
                >
                  <span className="sen-solution-curtain" aria-hidden="true" />
                  <div className="sen-solution-media">
                    <div className="sen-solution-zoom-frame">
                      <img src={sol.image} alt={sol.title} className="sen-solution-bg" loading="lazy" decoding="async" />
                    </div>
                    <div className="sen-solution-overlay" aria-hidden="true" />
                  </div>
                  <div className="sen-solution-hud" aria-hidden="true">
                    <span className="sen-solution-orb">↗</span>
                  </div>
                  <div className="sen-solution-content">
                    <h3>{sol.title}</h3>
                    <p>{sol.description}</p>
                    <span className="sen-solution-link">
                      Explore Solution <span className="sen-arrow">→</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Experience Excellence with Senchola */}
      <section className="sen-excellence-section">
        <div className="sen-container sen-excellence-grid">
          <div className="sen-excellence-copy" data-reveal data-reveal-dir="left">
            <h2>Experience Excellence with Senchola</h2>
            <p className="sen-excellence-lead">
              Embrace the transformative power of technology with Senchola, where our expertise meets your vision.
            </p>
            <p>
              From startups to big enterprises, development organizations to digital agencies, and SMEs to Governments,
              we cater to varied software requirements, delivering tailor-made solutions that drive innovation,
              efficiency, and growth.
            </p>
            <ul className="sen-benefits-grid">
              {EXCELLENCE_BENEFITS.map((benefit) => (
                <li key={benefit}>
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <circle cx="10" cy="10" r="9" fill="#e6f6f2" stroke="#0b8f77" strokeWidth="1.5" />
                    <path
                      d="M6.5 10.2L8.8 12.5L13.6 7.5"
                      stroke="#0b8f77"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="sen-excellence-marquees"
            aria-label="Senchola Partner and Client Logos"
            data-reveal
            data-reveal-dir="right"
          >
            {EXCELLENCE_ROWS.map((row) => (
              <InteractiveMarquee
                key={row.id}
                direction={row.direction}
                durationSec={115}
                viewportClassName="sen-excellence-row"
                trackClassName={`sen-excellence-track is-${row.direction}`}
              >
                {row.logos.map((client) => renderClientLogoTile(client, `${row.id}-a`, 'sen-excellence-logo-card', false))}
                {row.logos.map((client) => renderClientLogoTile(client, `${row.id}-b`, 'sen-excellence-logo-card', true))}
              </InteractiveMarquee>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Awards & Certifications */}
      <section className="sen-awards-section" data-reveal>
        <div className="sen-container">
          <h2 className="sen-awards-title">Awards &amp; Certifications</h2>
          <div className="sen-awards-grid">
            {AWARDS_AND_CERTIFICATIONS.map((award) => (
              <div key={award.id} className="sen-award-card">
                <img src={award.src} alt={award.alt} loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Project CTA and Statistics */}
      <section className="sen-stats-section">
        <div className="sen-stats-glow" aria-hidden="true" />
        <div className="sen-container sen-stats-inner">
          <div className="sen-stats-cta" data-reveal data-reveal-dir="left">
            <span className="sen-stats-eyebrow">Engineering Track Record</span>
            <h2>Got a Project in Mind? Tell Us More</h2>
            <p>Let&apos;s embark on a journey to transform your idea into a compelling digital presence.</p>
            <div className="sen-stats-actions">
              <Link to="/contact" className="sen-btn sen-btn-white">
                Get Started <span className="sen-arrow" aria-hidden="true">→</span>
              </Link>
              <a href="#consultation" className="sen-btn sen-btn-outline-white">
                Book Free Consultation
              </a>
            </div>
          </div>
          <div className="sen-stats-cards">
            {PROJECT_STATS.map((st, idx) => (
              <div
                key={st.label}
                className="sen-stat-box"
                data-reveal
                data-reveal-dir={dirForCol3(idx)}
              >
                <div className="sen-stat-orbit-wrap">
                  <StatOrbitalRing label={RING_LABELS[idx] || RING_LABELS[0]} uid={idx} />
                  <StatCounter value={st.value} />
                </div>
                <div className="sen-stat-label">{st.label}</div>
                {st.subLabel && <div className="sen-stat-sub">{st.subLabel}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Industry Panels */}
      <section
        className={`sen-industries-showcase${activeIndustryIdx !== null ? ' has-active' : ''}`}
        onMouseLeave={() => setActiveIndustryIdx(null)}
      >
        <div className="sen-industries-backdrops" aria-hidden="true">
          <img
            src="/media/2024/03/staff-banner.jpg.webp"
            alt=""
            className={`sen-industry-backdrop ${activeIndustryIdx === null ? 'is-visible' : ''}`}
            loading="lazy"
            decoding="async"
          />
          {INDUSTRIES.map((ind, idx) => (
            <img
              key={ind.title}
              src={ind.image}
              alt=""
              className={`sen-industry-backdrop ${activeIndustryIdx === idx ? 'is-visible' : ''}`}
              loading={activeIndustryIdx === idx ? 'eager' : 'lazy'}
              decoding="async"
            />
          ))}
        </div>
        <div className="sen-industries-scrim" aria-hidden="true" />

        <div className="sen-industries-columns">
          {INDUSTRIES.map((ind, idx) => {
            const isActive = activeIndustryIdx === idx;
            return (
              <article
                key={ind.title}
                className={`sen-industry-col ${isActive ? 'is-active' : ''}`}
                onMouseEnter={() => setActiveIndustryIdx(idx)}
                onFocus={() => setActiveIndustryIdx(idx)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setActiveIndustryIdx(null);
                  }
                }}
              >
                <img
                  src={ind.image}
                  alt={ind.title}
                  className="sen-industry-mobile-bg"
                  loading="lazy"
                  decoding="async"
                />
                <div className="sen-industry-col-overlay" aria-hidden="true" />
                <div className="sen-industry-col-inner" data-reveal data-reveal-dir={dirForCol3(idx)}>
                  <h3>{ind.title}</h3>
                  <div className="sen-industry-reveal">
                    <div className="sen-industry-reveal-inner">
                      <p>{ind.description}</p>
                      <Link to={ind.path} className="sen-industry-link">
                        Explore More <span className="sen-arrow">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 10. Powerful Solutions for Your Digital Success (01 Startups, 02 Enterprises, 03 Agencies) */}
      <section className="sen-audiences-section">
        <div className="sen-container">
          <div className="sen-section-header" data-reveal>
            <h2>Powerful Solutions for Your Digital Success</h2>
            <p>
              At Senchola Technology, we offer cutting-edge software solutions tailored to meet the unique needs of
              your business. Our goal is to empower businesses of all sizes with innovative technologies that streamline
              operations, deliver exceptional results, and drive growth.
            </p>
          </div>

          <div className="sen-audiences-grid">
            {AUDIENCE_CARDS.map((card, idx) => (
              <article
                key={card.number}
                className="sen-audience-card"
                data-reveal
                data-reveal-dir={dirForCol3(idx)}
              >
                <div className="sen-audience-num">{card.number}</div>
                <h3>{card.title}</h3>
                <p className="sen-audience-desc">{card.description}</p>
                <ul className="sen-audience-list">
                  {card.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link to={card.path} className="sen-know-more">
                  Explore More <span className="sen-arrow">→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Transform Your Business Today CTA */}
      <section className="sen-cta-banner">
        <div className="sen-container sen-cta-banner-inner">
          <div className="sen-cta-copy" data-reveal data-reveal-dir="left">
            <h2>Transform Your Business Today</h2>
            <p>Discover bespoke IT solutions for unparalleled business growth.</p>
            <div className="sen-cta-actions">
              <a href="#consultation" className="sen-btn sen-btn-white">
                Get Started
              </a>
            </div>
          </div>
          <div className="sen-cta-media" data-reveal data-reveal-dir="right">
            <img src="/media/2024/05/sen0101-1.png" alt="Senchola Digital Transformation" loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      {/* 12. Frequently Asked Questions */}
      <section className="sen-faq-section" data-reveal>
        <div className="sen-container">
          <div className="sen-section-header">
            <h2>Frequently Asked Questions</h2>
            <p>Here are some questions related to software outsourcing that our clients frequently ask:</p>
          </div>

          <div
            className="sen-faq-list"
            onMouseLeave={() => {
              if (lockedFaqIdx === null) setHoveredFaqIdx(-1);
            }}
          >
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              const isLocked = lockedFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  className={`sen-faq-item ${isOpen ? 'is-open' : ''} ${isLocked ? 'is-locked' : ''}`}
                  onMouseEnter={() => {
                    if (lockedFaqIdx === null) setHoveredFaqIdx(idx);
                  }}
                >
                  <button
                    type="button"
                    className="sen-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => handleFaqClick(idx)}
                  >
                    <span>{faq.question}</span>
                    <span className="sen-accordion-icon" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  <div className="sen-accordion-collapse" aria-hidden={!isOpen}>
                    <div className="sen-faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. Blog and Case Studies */}
      <section className="sen-blog-section">
        <div className="sen-container">
          <div className="sen-section-header sen-section-header-row" data-reveal>
            <div>
              <h2>Insights &amp; Case Studies</h2>
              <p>Practical engineering guides, outsourcing insights, and delivered product case studies.</p>
            </div>
            <Link to="/blog" className="sen-btn sen-btn-secondary">
              View All Articles
            </Link>
          </div>

          <div className="sen-blog-editorial-list">
            {homeBlogs.slice(0, 6).map((post, idx) => {
              const alignRight = idx % 2 === 1;
              return (
                <article
                  key={post.slug}
                  className={`sen-blog-editorial-card ${alignRight ? 'is-align-right' : 'is-align-left'}`}
                  data-reveal
                  data-reveal-dir={alignRight ? 'right' : 'left'}
                >
                  <div className="sen-blog-corner-shade" aria-hidden="true" />
                  <Link to={`/blog/${post.slug}`} className="sen-blog-editorial-thumb sen-blog-editorial-thumb-link">
                    <img src={post.featuredImage} alt={post.title} loading="lazy" decoding="async" />
                    <span className="sen-blog-badge">{post.kind}</span>
                  </Link>
                  <div className="sen-blog-editorial-body">
                    <span className="sen-blog-index">0{idx + 1}</span>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>
                    <Link to={`/blog/${post.slug}`} className="sen-know-more">
                      Read {post.kind} <span className="sen-arrow">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 14. Book Free Consultation Form */}
      <ConsultationForm id="consultation" />

      {/* 15. Job Application Portal Link */}
      <section id="job-application-cta" className="sen-home-job-section">
        <div className="sen-container">
          <div className="sen-home-job-card">
            <div className="sen-home-job-copy">
              <span className="sen-eyebrow">Careers &amp; Talent Intake</span>
              <h2>Job Application Form</h2>
              <p>
                Looking to build your career with Senchola? Open our dedicated application form to submit your degree,
                college details, experience, and resume.
              </p>
            </div>
            <div className="sen-home-job-actions">
              <Link to="/job-application" className="sen-btn sen-btn-primary">
                Apply Now — Job Application Form <span className="sen-arrow">→</span>
              </Link>
              <Link to="/career" className="sen-btn sen-btn-secondary">
                View Open Roles
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
