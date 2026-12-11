import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import TechIcon from '../components/TechIcon';
import sitePages from '../data/sitePages.json';
import blogPosts from '../data/blogPosts.json';
import jobOpenings from '../data/jobOpenings.json';
import { fetchAllBlogs, fetchAllPages } from '../services/apiClient';
import { useLiveJobOpenings } from '../hooks/useLiveJobOpenings';
import { getBackendUrl } from '../services/apiClient';
import {
  ENGINEERING_SERVICES,
  SOLUTIONS_WE_DELIVER,
  TECHNOLOGY_GROUPS,
  INDUSTRIES,
  AUDIENCE_CARDS,
} from '../data/homeData';

const buildCoreRoutes = (jobsCount, blogsCount) => [
  { label: 'Home Page', path: '/', desc: 'Main software engineering, consulting & outsourcing showcase' },
  { label: 'Services Directory', path: '/services', desc: 'All software development & engineering services' },
  { label: 'Solutions Directory', path: '/solutions', desc: 'CRM, HRM, Workforce, Supply Chain, Fleet & Operations' },
  { label: 'Technologies Hub', path: '/technologies', desc: 'Programming, Trending AI/IoT, Cloud & Enterprise Platforms' },
  { label: 'Industries Directory', path: '/industries', desc: 'Banking, Logistics, Retail, Healthcare & Travel' },
  { label: 'Company / About Us', path: '/company', desc: 'About Senchola Technology Solutions & core values' },
  { label: 'Careers & Job Openings', path: '/career', desc: `${jobsCount} active roles & resume application form` },
  { label: 'Job Application Form', path: '/job-application', desc: 'Apply with Engineering/Arts degree, India colleges, experience & resume' },
  { label: 'Blog & Case Studies', path: '/blog', desc: `${blogsCount} engineering guides & delivery case studies` },
  { label: 'Contact & Consultation', path: '/contact', desc: 'Bangalore, New Delhi & Trichy offices, Map, Calendly & form' },
  { label: 'Privacy Policy', path: '/privacy-policy', desc: 'GDPR & CCPA privacy practices' },
  { label: 'Cookie Policy & Settings', path: '/cookie-policy', desc: 'Cookie categories & preference controls' },
  { label: 'Refund & Cancellation Policy', path: '/refund-policy', desc: 'Policy terms & refund ticket submission' },
];

const dirForCol3 = (idx) => (idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right');

export default function SiteViewPage() {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [pages, setPages] = useState(sitePages);
  const [blogs, setBlogs] = useState(blogPosts);
  const jobs = useLiveJobOpenings();

  useEffect(() => {
    let active = true;
    fetchAllPages()
      .then((remote) => {
        if (active && Array.isArray(remote) && remote.length > 0) setPages(remote);
      })
      .catch(() => {});
    fetchAllBlogs()
      .then((remote) => {
        if (active && Array.isArray(remote) && remote.length > 0) setBlogs(remote);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const q = query.trim().toLowerCase();

  const matches = (label, extra = '') =>
    !q || label.toLowerCase().includes(q) || extra.toLowerCase().includes(q);

  const groupedWpPages = useMemo(() => {
    const groups = {
      services: [],
      solutions: [],
      technologies: [],
      industries: [],
      audiences: [],
      company: [],
    };
    pages
      .filter((p) => p.slug !== 'home' && p.slug !== 'technologies')
      .forEach((p) => {
        if (!matches(p.title, p.slug)) return;
        const cat = groups[p.category] ? p.category : 'services';
        groups[cat].push(p);
      });
    return groups;
  }, [q, pages]);

  const coreRoutes = useMemo(() => buildCoreRoutes(jobs.length, blogs.length), [jobs.length, blogs.length]);
  const filteredCore = coreRoutes.filter((r) => matches(r.label, `${r.path} ${r.desc}`));
  const filteredBlogs = blogs.filter((b) => matches(b.title, `${b.slug} ${b.kind}`));

  const techLinksCount = TECHNOLOGY_GROUPS.reduce((acc, g) => acc + g.items.length, 0);
  const totalCount =
    coreRoutes.length +
    pages.filter((p) => p.slug !== 'home').length +
    blogs.length +
    3;

  const filterTabs = [
    { id: 'all', label: `All Links (${totalCount})` },
    { id: 'core', label: `Core & Policies (${coreRoutes.length})` },
    { id: 'technologies', label: `Technologies (${techLinksCount})` },
    { id: 'services', label: `Services (${pages.filter((p) => p.category === 'services').length})` },
    { id: 'solutions', label: `Solutions (${SOLUTIONS_WE_DELIVER.length})` },
    { id: 'industries', label: `Industries & Audiences (${groupedWpPages.industries.length + AUDIENCE_CARDS.length})` },
    { id: 'blog', label: `Blog & Case Studies (${blogs.length})` },
  ];

  const showSection = (id) => activeFilter === 'all' || activeFilter === id;

  return (
    <div className="sen-page">
      <SeoHead
        title="Site View — Complete Website Map & All Go-Through Links | Senchola Technology Solutions"
        description="Complete Site View listing every Senchola Technology Solutions page, engineering service, enterprise solution, technology stack, industry, blog, case study, policy, and JSP portal link."
        canonicalPath="/site-view"
      />

      <section className="sen-page-banner">
        <div className="sen-container">
          <nav className="sen-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Site View</span>
          </nav>
          <h1>Site View &amp; Complete Go-Through Directory</h1>
          <p>
            Browse every page, service, solution, technology, industry, article, policy, SEO feed, and admin portal
            link across Senchola Technology Solutions in one place.
          </p>
          <div className="sen-siteview-metrics" aria-label="Directory summary metrics">
            <div className="sen-siteview-metric">
              <strong>{totalCount}+</strong>
              <span>Indexed Routes</span>
            </div>
            <div className="sen-siteview-metric">
              <strong>{techLinksCount}</strong>
              <span>Tech Stacks</span>
            </div>
            <div className="sen-siteview-metric">
              <strong>{SOLUTIONS_WE_DELIVER.length}</strong>
              <span>Enterprise Solutions</span>
            </div>
            <div className="sen-siteview-metric">
              <strong>{blogPosts.length}</strong>
              <span>Case Studies &amp; Blogs</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sen-section">
        <div className="sen-container">
          <div className="sen-directory-toolbar" data-reveal>
            <div className="sen-filter-bar" role="group" aria-label="Filter site view sections">
              {filterTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`sen-chip ${activeFilter === t.id ? 'is-active' : ''}`}
                  onClick={() => setActiveFilter(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="sen-directory-search sen-siteview-search-wrap">
              <label htmlFor="site-view-search" className="sr-only">
                Search all site links
              </label>
              <input
                id="site-view-search"
                type="search"
                placeholder="Search any page, tech, service, or link..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className="sen-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="sen-siteview-sections">
            {showSection('core') && filteredCore.length > 0 && (
              <div className="sen-siteview-group">
                <h2 data-reveal>
                  <span>Main Pages, Policies &amp; Portals</span>
                  <span className="sen-siteview-heading-count">{filteredCore.length + 3}</span>
                </h2>
                <div className="sen-siteview-grid">
                  {filteredCore.map((item, idx) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="sen-siteview-card"
                      data-reveal
                      data-reveal-dir={dirForCol3(idx)}
                    >
                      <div className="sen-siteview-card-top">
                        <strong>{item.label}</strong>
                        <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                      </div>
                      <span>{item.desc}</span>
                      <code>{item.path}</code>
                    </Link>
                  ))}
                  {matches('JSP Admin Portal', '/jsp/admin/dashboard') && (
                    <a
                      href={getBackendUrl('/jsp/admin/dashboard')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sen-siteview-card"
                      data-reveal
                      data-reveal-dir="left"
                    >
                      <div className="sen-siteview-card-top">
                        <strong>Admin Portal (Spring Boot + JSP)</strong>
                        <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                      </div>
                      <span>Server-rendered JSP back-office for CMS, inquiries &amp; refunds</span>
                      <code>/jsp/admin/dashboard</code>
                    </a>
                  )}
                  {matches('Dynamic XML Sitemap', '/sitemap.xml') && (
                    <a
                      href={getBackendUrl('/sitemap.xml')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sen-siteview-card"
                      data-reveal
                      data-reveal-dir="up"
                    >
                      <div className="sen-siteview-card-top">
                        <strong>Dynamic SEO Sitemap (XML)</strong>
                        <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                      </div>
                      <span>Generated by content-service across all 156 pages &amp; blogs</span>
                      <code>/sitemap.xml</code>
                    </a>
                  )}
                  {matches('Robots.txt', '/robots.txt') && (
                    <a
                      href={getBackendUrl('/robots.txt')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sen-siteview-card"
                      data-reveal
                      data-reveal-dir="right"
                    >
                      <div className="sen-siteview-card-top">
                        <strong>Robots.txt (SEO)</strong>
                        <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                      </div>
                      <span>Search engine crawler rules &amp; sitemap directive</span>
                      <code>/robots.txt</code>
                    </a>
                  )}
                </div>
              </div>
            )}

            {showSection('technologies') && (
              <div className="sen-siteview-group">
                <h2 data-reveal>
                  <span>All Technologies</span>
                  <span className="sen-siteview-heading-count">{techLinksCount}</span>
                </h2>
                <div className="sen-tech-groups-grid">
                  {TECHNOLOGY_GROUPS.map((group, idx) => {
                    const items = group.items.filter((it) => matches(it.label, it.path));
                    if (items.length === 0) return null;
                    return (
                      <div
                        key={group.heading}
                        className="sen-info-card sen-hover-card"
                        data-reveal
                        data-reveal-dir={dirForCol3(idx)}
                      >
                        <h3>{group.heading}</h3>
                        <ul className="sen-siteview-list">
                          {items.map((it) => (
                            <li key={it.path}>
                              <Link to={it.path}>
                                <span className="sen-tech-inline-label">
                                  <TechIcon path={it.path} label={it.label} />
                                  <span>{it.label}</span>
                                </span>
                                <span aria-hidden="true">→</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {showSection('solutions') && (
              <div className="sen-siteview-group">
                <h2 data-reveal>
                  <span>Solutions We Deliver</span>
                  <span className="sen-siteview-heading-count">{SOLUTIONS_WE_DELIVER.length}</span>
                </h2>
                <div className="sen-siteview-grid">
                  {SOLUTIONS_WE_DELIVER.filter((s) => matches(s.title, s.description)).map((sol, idx) => (
                    <Link
                      key={sol.title}
                      to={sol.path}
                      className="sen-siteview-card"
                      data-reveal
                      data-reveal-dir={dirForCol3(idx)}
                    >
                      <div className="sen-siteview-card-top">
                        <strong>{sol.title}</strong>
                        <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                      </div>
                      <span>{sol.description}</span>
                      <code>{sol.path}</code>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {showSection('services') && (
              <div className="sen-siteview-group">
                <h2 data-reveal>
                  <span>Core Engineering Practices &amp; All Service Pages</span>
                  <span className="sen-siteview-heading-count">{ENGINEERING_SERVICES.length}</span>
                </h2>
                <div className="sen-tech-groups-grid" style={{ marginBottom: 24 }}>
                  {ENGINEERING_SERVICES.filter(
                    (svc) =>
                      matches(svc.title, svc.description) ||
                      svc.bullets.some((b) => matches(b.label, b.path))
                  ).map((svc, idx) => (
                    <div
                      key={svc.id}
                      className="sen-info-card sen-hover-card"
                      data-reveal
                      data-reveal-dir={dirForCol3(idx)}
                    >
                      <div className="sen-siteview-svc-head">
                        <img src={svc.icon} alt="" aria-hidden="true" />
                        <h3>
                          <Link to={svc.knowMorePath}>{svc.title}</Link>
                        </h3>
                      </div>
                      <ul className="sen-siteview-list">
                        {svc.bullets.map((b) => (
                          <li key={b.label}>
                            <Link to={b.path}>
                              <span>{b.label}</span>
                              <span aria-hidden="true">→</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {groupedWpPages.services.length > 0 && (
                  <div className="sen-info-card sen-hover-card" data-reveal>
                    <h3>Complete WordPress-Migrated Service Pages ({groupedWpPages.services.length})</h3>
                    <div className="sen-siteview-pills">
                      {groupedWpPages.services.map((p) => (
                        <Link key={p.slug} to={`/page/${p.slug}`} className="sen-siteview-pill">
                          {p.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {showSection('industries') && (
              <div className="sen-siteview-group">
                <h2 data-reveal>
                  <span>Industries &amp; Client Audiences</span>
                  <span className="sen-siteview-heading-count">
                    {INDUSTRIES.length + AUDIENCE_CARDS.length}
                  </span>
                </h2>
                <div className="sen-siteview-grid">
                  {INDUSTRIES.filter((ind) => matches(ind.title, ind.description)).map((ind, idx) => (
                    <Link
                      key={ind.title}
                      to={ind.path}
                      className="sen-siteview-card"
                      data-reveal
                      data-reveal-dir={dirForCol3(idx)}
                    >
                      <div className="sen-siteview-card-top">
                        <strong>{ind.title}</strong>
                        <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                      </div>
                      <span>{ind.description}</span>
                      <code>{ind.path}</code>
                    </Link>
                  ))}
                  {groupedWpPages.industries
                    .filter((p) => !INDUSTRIES.some((i) => i.path === `/page/${p.slug}`))
                    .map((p, idx) => (
                      <Link
                        key={p.slug}
                        to={`/page/${p.slug}`}
                        className="sen-siteview-card"
                        data-reveal
                        data-reveal-dir={dirForCol3(idx)}
                      >
                        <div className="sen-siteview-card-top">
                          <strong>{p.title}</strong>
                          <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                        </div>
                        <span>{p.seoDescription}</span>
                        <code>{`/page/${p.slug}`}</code>
                      </Link>
                    ))}
                  {AUDIENCE_CARDS.filter((a) => matches(a.title, a.description)).map((card, idx) => (
                    <Link
                      key={card.number}
                      to={card.path}
                      className="sen-siteview-card"
                      data-reveal
                      data-reveal-dir={dirForCol3(idx)}
                    >
                      <div className="sen-siteview-card-top">
                        <strong>
                          {card.number} — {card.title}
                        </strong>
                        <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                      </div>
                      <span>{card.description}</span>
                      <code>{card.path}</code>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {showSection('blog') && filteredBlogs.length > 0 && (
              <div className="sen-siteview-group">
                <h2 data-reveal>
                  <span>Blog Articles &amp; Case Studies</span>
                  <span className="sen-siteview-heading-count">{filteredBlogs.length}</span>
                </h2>
                <div className="sen-siteview-grid">
                  {filteredBlogs.map((post, idx) => (
                    <Link
                      key={post.slug}
                      to={`/blog/${post.slug}`}
                      className="sen-siteview-card"
                      data-reveal
                      data-reveal-dir={dirForCol3(idx)}
                    >
                      <span className="sen-tag" style={{ marginBottom: 4 }}>
                        {post.kind}
                      </span>
                      <div className="sen-siteview-card-top">
                        <strong>{post.title}</strong>
                        <span className="sen-siteview-arrow" aria-hidden="true">↗</span>
                      </div>
                      <span>{post.excerpt}</span>
                      <code>{`/blog/${post.slug}`}</code>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
