import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import ConsultationForm from '../components/ConsultationForm';
import TechIcon from '../components/TechIcon';
import sitePages from '../data/sitePages.json';
import { TECHNOLOGY_GROUPS } from '../data/homeData';
import { fetchAllPages, fetchPageBySlug } from '../services/apiClient';

const GENERIC_BULLET_LINES = new Set([
  "India's Top 1% Software Talent",
  'Trusted by Startups to Fortune 500',
  'Idea to Deployment, We Handle All',
  'Time-Zone Friendly: Global Presence',
  'Top-tier Data Security Protocols',
  'On-time Delivery, No Surprises',
  'First Time Right Process',
  'Skilled and experienced team',
  'Advanced tools and technologies',
  'Domain knowledge',
  'Client-centric approach',
  'Quality assurance',
  'Timely delivery',
  'No hidden costs',
  '160 Hours of part & full time',
  'Monthly billing',
  'Pay only for measurable work',
  'Optimal flexibility',
  'Agile Team',
  'Small projects',
  'Complete control over budget',
  'Requirement based working hours',
  'Requirement-based work',
  'Low financial risk',
  'Agile processes',
  'Transparent pricing',
  'Maximum flexibility',
  'Suitable for startups, MVPs and software/product companies',
  'Scale on-demand',
  'Quick & cost-effective',
  'Avoid hiring hassles',
  '(also known as product engineering teams)',
  '(also known as team extension or staff augmentation)',
  '(best suited for small-mid scale projects)',
  'Fixed Price Model:',
  'Time & Material Model:',
]);

function isBranchFaqStart(line, nextLine) {
  if (/^(FAQs?|FAQs?\s+(Related|On)\b.*|Frequently Asked Questions)$/i.test(line)) return true;
  if (
    /^(Learn more about our processes|Know more about our processes|Here are answers to|Here are (a few|some) of the (most |commonly )?(frequently )?asked questions|Explore more about our work process with the following FAQs|You can easily connect with our team for consultation\. Below are some of the frequently asked)/i.test(
      line
    )
  ) {
    return true;
  }
  if (/^Choose From Our \.NET Hiring Models$/i.test(line) && /frequently asked questions|^Q\./i.test(nextLine || '')) {
    return true;
  }
  return /^Q\.\s/i.test(line);
}

function isBranchCtaOrNoise(line, nextLine) {
  if (/^\[(contact-form-7|awsmjobs)[^\]]*\]$/i.test(line)) return true;
  if (/^RELATED\s+(SERVICES|SOLUTIONS|TECHNOLOGIES|INDUSTRIES)\s*:?$/i.test(line)) return true;
  if (/^Awards\s*&?\s*Certifications?\s*-?$/i.test(line)) return true;
  if (/^Trusted by startups and (Fortune 500|Industries) companies$/i.test(line)) return true;
  if (/^From startups to big enterprises,\s*development$/i.test(line)) return true;
  if (/lorem ipsum dolor sit amet|click edit button to change this text|proin gravida nibh vel velit auctor aliquet/i.test(line)) {
    return true;
  }
  if (/^•?\s*(anbu|Tab #\d+|Toggle #\d+)$/i.test(line)) return true;
  if (/^(Know More|More Know|Get Started|Learn More|Explore More|Free Consultation|Achieve Agile Excellence)$/i.test(line)) return true;
  if (/^(Let['’]s Discuss Your Project|Got a Project in Mind\? Tell Us More|Experience Uninterrupted Operations|From Concept to Code|Elevate Operational Efficiency!)$/i.test(line)) {
    return true;
  }
  if (
    /^(Get free consultation and let us know|Schedule a free consultation with us|Simply drop us a message|Drop us a line and we[’']ll get back to you|Contact us to schedule a personalized discussion|Contact our managers to describe your requirements|Let[’']s embark on a journey|Discover bespoke IT solutions|Give us a call today|So, ready to get started\? Give us a call|Get in touch with us today|Ensure your business never sleeps|Dive into Comprehensive Outsourced|Streamline workflows for maximized operational|Our .* company has had the privilege of working with some amazing companies)/i.test(
      line
    )
  ) {
    return true;
  }
  if (/^Contact Us$/i.test(line) && !/If you have any questions or suggestions about our Privacy Policy/i.test(nextLine || '')) {
    return true;
  }
  if (/^(125|10|900|97|650|675|2500)(\s*\+|%)?$|^[+%]$|^(Full time-staff|Years [Ee]xperience|Satisfied Customers|Client Retention)$/.test(line)) {
    return true;
  }
  return GENERIC_BULLET_LINES.has(line);
}

function cleanLines(text, page) {
  const slug = String(page?.slug || '');
  const titleLower = String(page?.title || '').trim().toLowerCase();
  let lines = String(text || '')
    .split('\n')
    .map((l) =>
      l
        .trim()
        .replace(/&hellip;/gi, '…')
        .replace(/:We Are India[’']s$/i, ':')
        .replace(/\bValueCoders[’']s\b/gi, "Senchola Technology's")
        .replace(/\bValueCoders[’']\b/gi, "Senchola Technology's")
        .replace(/\bValue[Cc]oders\b/g, 'Senchola Technology')
    )
    .filter((l) => l && l !== '•');

  if (
    lines.length >= 3 &&
    lines[0] === 'Home' &&
    /^(Services|Solutions|Technology|Technologies|Industries|Hire Software Developers|Company)$/i.test(lines[1])
  ) {
    const leafLower = lines[2].toLowerCase();
    const line3 = lines[3] || '';
    const line3IsBodyPara = line3.length > 90 && /[.!?]$/.test(line3);
    if (!line3IsBodyPara) {
      lines = lines.slice(3);
      if (lines.length > 0 && (lines[0].toLowerCase() === leafLower || lines[0].toLowerCase() === titleLower)) {
        lines = lines.slice(1);
      }
    } else {
      lines = lines.slice(2);
    }
  }

  const cut = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (slug !== 'privacy-policy' && isBranchFaqStart(line, lines[i + 1])) break;
    if (/^RELATED\s+(SERVICES|SOLUTIONS|TECHNOLOGIES|INDUSTRIES)\s*:?$/i.test(line)) break;
    if (
      /^Book Free Consultation$/i.test(line) &&
      i + 1 < lines.length &&
      /^Guaranteed response within 8 business hours\.?$/i.test(lines[i + 1])
    ) {
      let j = i + 1;
      while (
        j < lines.length &&
        /^(Guaranteed response within 8 business hours\.?|Fill up your details|Get Custom Solutions, Recommendations, Estimates\.?|What's next\?|One of our Account Managers will contact you shortly|\[contact-form-7[^\]]*\])$/i.test(
          lines[j]
        )
      ) {
        j += 1;
      }
      i = j - 1;
      continue;
    }
    cut.push(line);
  }

  const deduped = [];
  for (let i = 0; i < cut.length; i += 1) {
    const line = cut[i];
    if (
      (slug !== 'company' && /^About Us$/i.test(line)) ||
      /^What Our Clients Have to Say About Us$/i.test(line) ||
      /^(WE ARE INDIA|We Are India|We are India|WE ARE A LEADING|We Are A Leading|We Lead India|Your Premier Custom|Your Trusted Partner for Award-Winning|Experience Excellence with Senchola)\b/i.test(
        line
      ) ||
      /^Why Choose (Senchola Technology|ValueCoders)\b/i.test(line) ||
      /^What Sets (Senchola Technology|ValueCoders) Apart\b/i.test(line) ||
      /^Choose From (Our|A Variety Of|Flexible) .*Hiring Models$/i.test(line)
    ) {
      break;
    }
    if (isBranchCtaOrNoise(line, cut[i + 1])) continue;
    if (deduped[deduped.length - 1] !== line) {
      deduped.push(line);
    }
  }
  return deduped;
}

const EXACT_GROUP_CATEGORIES = new Set([
  'mobility',
  'frontend',
  'front-end',
  'backend',
  'back-end',
  'frontend & full stack',
  'web & full stack',
  'content management',
  'ecommerce & cms',
  'blockchain',
  'blockchain & ml',
  'ml & ai',
  'cloud platforms',
  'cloud & devops',
  'cloud platforms & infrastructure',
  'cloud services',
  'database',
  'data base',
  'data storage',
  'data integration',
  'data visualization',
  'data warehouse technologies',
  'cloud data storage',
  'testing',
  'application / web servers',
  'development approaches',
  'technologies / frameworks',
  'programming languages',
  'languages & technologies',
  'os & languages',
  'frameworks',
  'dl frameworks',
  'ml frameworks',
  'ml platforms',
  'libraries',
  'big data',
  'network architectures',
  'platforms',
  'custom development: back end',
  'reporting tools',
  'generative ai models',
  'data processing & management',
  'containerization & deployment',
  'version control',
  'apis for ai model integration',
  'others',
  'utilities',
  'pub/sub messaging',
  'design the product',
  'build infrastructure',
  'consulting services',
  'supported environment & containerization',
  'middleware & bundle',
  'networking & forums',
  'testing & app state',
  'database & server',
  'app framework & app server',
  'languages, navigation & configuration',
  'utilites & pub/sub messaging',
  'analytics & monitoring',
  'ci/cd',
]);

function isGroupCategoryHeading(line) {
  if (!line || line.length > 52 || line.startsWith('•') || /[.!?]$/.test(line)) return false;
  if (EXACT_GROUP_CATEGORIES.has(line.toLowerCase())) return true;
  return /:$/.test(line) || /\s\/\s/.test(line);
}

function isHeadingCandidate(line) {
  return Boolean(line) && !line.startsWith('•') && line.length <= 88 && !/\.$/.test(line);
}

function isBodyParagraph(line) {
  return Boolean(line) && !line.startsWith('•') && (line.length > 72 || /\.$/.test(line) || (/:$/.test(line) && line.length > 35));
}

function isMajorSectionTitle(line, next, next2, next3, hasActiveSection) {
  if (!isHeadingCandidate(line)) return false;
  if (
    /^(Our |Benefits |Why |Features |Types |Solutions |Technologies|Tech Stacks|Technology Stack|CRM Technologies|ML Technologies|Step \d|For (Startups|Enterprises)|Industries |Approaches |Leverage |End-to-End |Banking & Finance Software|How (Our|CTO) |eCommerce Success )/i.test(
      line
    )
  ) {
    return true;
  }
  if (/Expertise$|Tech Stack$|Capabilities$/i.test(line) && (isBodyParagraph(next) || isGroupCategoryHeading(next2))) {
    return true;
  }
  if (
    !hasActiveSection &&
    /Services$|Solutions$/i.test(line) &&
    line.split(' ').length >= 4 &&
    isBodyParagraph(next) &&
    next.length > 90 &&
    next2 &&
    isHeadingCandidate(next2) &&
    isBodyParagraph(next3)
  ) {
    return true;
  }
  return false;
}

function parseBranchBlocks(lines, pageTitle) {
  const blocks = [];
  let i = 0;

  const intro = { heading: null, paragraphs: [], bullets: [] };
  while (i < lines.length) {
    const cur = lines[i];
    const next = lines[i + 1] || '';
    if (intro.paragraphs.length > 0 && isHeadingCandidate(cur)) break;

    if (i === 0 && isHeadingCandidate(cur) && isBodyParagraph(next)) {
      if (
        isMajorSectionTitle(cur, next, lines[i + 2], lines[i + 3], false) &&
        lines[i + 2] &&
        isHeadingCandidate(lines[i + 2]) &&
        !/Services$|Solutions$/i.test(cur)
      ) {
        break;
      }
      if (cur.toLowerCase() !== String(pageTitle || '').toLowerCase()) {
        intro.heading = cur;
      }
      intro.paragraphs.push(next);
      i += 2;
      continue;
    }
    if (i === 0 && isBodyParagraph(cur)) {
      intro.paragraphs.push(cur);
      i += 1;
      continue;
    }
    if (cur.startsWith('•') && intro.paragraphs.length > 0) {
      intro.bullets.push(cur.replace(/^•\s*/, ''));
      i += 1;
      continue;
    }
    if (isBodyParagraph(cur) && intro.paragraphs.length > 0 && !isHeadingCandidate(next)) {
      intro.paragraphs.push(cur);
      i += 1;
      continue;
    }
    break;
  }

  if (intro.heading || intro.paragraphs.length || intro.bullets.length) {
    blocks.push({ kind: 'intro', ...intro });
  }

  let currentSection = null;
  const flushSection = () => {
    if (currentSection) {
      blocks.push(currentSection);
      currentSection = null;
    }
  };
  const ensureSection = () => {
    if (!currentSection) {
      currentSection = { kind: 'section', heading: null, subtitle: null, cards: [], groups: [], tags: [], notes: [] };
    }
  };

  while (i < lines.length) {
    const cur = lines[i];
    const next = lines[i + 1] || '';
    const next2 = lines[i + 2] || '';
    const next3 = lines[i + 3] || '';

    if (cur.startsWith('•')) {
      ensureSection();
      const items = [];
      while (i < lines.length && lines[i].startsWith('•')) {
        const cleaned = lines[i].replace(/^•\s*/, '').trim();
        if (cleaned) items.push(cleaned);
        i += 1;
      }
      if (
        currentSection.cards.length > 0 &&
        currentSection.cards[currentSection.cards.length - 1].bullets.length === 0 &&
        currentSection.notes.length === 0
      ) {
        currentSection.cards[currentSection.cards.length - 1].bullets.push(...items);
      } else {
        currentSection.notes.push({ bullets: items });
      }
      continue;
    }

    if (isGroupCategoryHeading(cur) && next && next.length <= 52 && !next.startsWith('•') && !isGroupCategoryHeading(next)) {
      ensureSection();
      const chips = [];
      i += 1;
      while (
        i < lines.length &&
        lines[i].length <= 52 &&
        !lines[i].startsWith('•') &&
        !isGroupCategoryHeading(lines[i]) &&
        !(isHeadingCandidate(lines[i]) && isBodyParagraph(lines[i + 1])) &&
        !isMajorSectionTitle(lines[i], lines[i + 1], lines[i + 2], lines[i + 3], true) &&
        !/!$/.test(lines[i])
      ) {
        chips.push(lines[i]);
        i += 1;
      }
      if (chips.length > 0) {
        currentSection.groups.push({ title: cur, chips });
        continue;
      }
      i -= 1;
    }

    if (
      isHeadingCandidate(cur) &&
      isBodyParagraph(next) &&
      (/!$/.test(cur) ||
        /^(Elevate Your|Build Apps|Jumpstart|Optimize with|Migrate to|Step into|Stay Ahead|Banking Solutions|One App|Ready for|Future-Proof)/i.test(
          cur
        )) &&
      next.length <= 150 &&
      !next2.startsWith('•') &&
      (!next2 || isHeadingCandidate(next2))
    ) {
      flushSection();
      blocks.push({ kind: 'spotlight', heading: cur, text: next });
      i += 2;
      continue;
    }

    const hasActiveSection = Boolean(currentSection);
    if (isMajorSectionTitle(cur, next, next2, next3, hasActiveSection) && isBodyParagraph(next)) {
      flushSection();
      currentSection = { kind: 'section', heading: cur, subtitle: next, cards: [], groups: [], tags: [], notes: [] };
      i += 2;
      continue;
    }

    if (isMajorSectionTitle(cur, next, next2, next3, hasActiveSection) && (isHeadingCandidate(next) || isGroupCategoryHeading(next))) {
      flushSection();
      currentSection = { kind: 'section', heading: cur, subtitle: null, cards: [], groups: [], tags: [], notes: [] };
      i += 1;
      continue;
    }

    if (isHeadingCandidate(cur) && isBodyParagraph(next)) {
      ensureSection();
      const card = { title: cur, description: next, bullets: [] };
      i += 2;
      while (i < lines.length && lines[i].startsWith('•')) {
        const cleaned = lines[i].replace(/^•\s*/, '').trim();
        if (cleaned) card.bullets.push(cleaned);
        i += 1;
      }
      while (
        i < lines.length &&
        !lines[i].startsWith('•') &&
        lines[i].length <= 58 &&
        !isGroupCategoryHeading(lines[i]) &&
        !isMajorSectionTitle(lines[i], lines[i + 1], lines[i + 2], lines[i + 3], true) &&
        !isBodyParagraph(lines[i + 1]) &&
        !/!$/.test(lines[i])
      ) {
        if (lines[i].split(' ').length >= 2 || /\.$/.test(lines[i])) {
          card.bullets.push(lines[i].replace(/\.$/, ''));
          i += 1;
        } else {
          break;
        }
      }
      currentSection.cards.push(card);
      continue;
    }

    if (isHeadingCandidate(cur) && !isBodyParagraph(cur)) {
      ensureSection();
      currentSection.tags.push(cur);
      i += 1;
      continue;
    }

    ensureSection();
    currentSection.notes.push({ text: cur });
    i += 1;
  }

  flushSection();
  return blocks;
}

function getBranchMonogram(title) {
  const words = String(title || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'SC';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function renderStructuredBlocks(blocks, pageTitle) {
  let sectionIndex = 0;
  const monogram = getBranchMonogram(pageTitle);

  return (
    <div className="sen-branch-flow">
      {blocks.map((block, bIdx) => {
        if (block.kind === 'intro') {
          return (
            <div key={`intro-${bIdx}`} className="sen-branch-intro sen-branch-intro-bento" data-reveal>
              <div className="sen-branch-intro-side">
                <div className="sen-branch-intro-monogram" aria-hidden="true">
                  {monogram}
                </div>
                <span className="sen-branch-kicker is-dark">
                  <span className="sen-branch-pointer-dot" aria-hidden="true" />
                  Overview
                </span>
                <p className="sen-branch-intro-caption">Focused {pageTitle} Architecture &amp; Capabilities</p>
              </div>
              <div className="sen-branch-intro-main">
                {block.heading && <h2 className="sen-branch-intro-title">{block.heading}</h2>}
                {block.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="sen-branch-intro-text">
                    {p}
                  </p>
                ))}
                {block.bullets.length > 0 && (
                  <ul className="sen-branch-point-list">
                    {block.bullets.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        }

        if (block.kind === 'spotlight') {
          return (
            <div key={`spot-${bIdx}`} className="sen-branch-spotlight" data-reveal>
              <div className="sen-branch-spotlight-icon" aria-hidden="true">
                ▸
              </div>
              <div className="sen-branch-spotlight-copy">
                <span className="sen-branch-spotlight-tag">Strategic Highlight</span>
                <h3>{block.heading}</h3>
                <p>{block.text}</p>
              </div>
              <div className="sen-branch-spotlight-orb" aria-hidden="true" />
            </div>
          );
        }

        sectionIndex += 1;
        const secNum = String(sectionIndex).padStart(2, '0');
        const cardCount = block.cards.length;
        const cardGridClass =
          cardCount === 1
            ? 'sen-branch-grid-1 sen-branch-card-grid'
            : cardCount === 2 || cardCount === 4
              ? 'sen-card-grid-2 sen-branch-card-grid'
              : 'sen-card-grid sen-branch-card-grid';
        const isWideLead = cardCount >= 5 && cardCount % 3 === 2;
        const isFullLead = cardCount >= 7 && cardCount % 3 === 1;
        const groupGridClass =
          block.groups.length === 1
            ? 'sen-branch-grid-1 sen-branch-tech-grid'
            : block.groups.length === 2
              ? 'sen-card-grid-2 sen-branch-tech-grid'
              : 'sen-card-grid sen-branch-tech-grid';

        return (
          <section
            key={`sec-${bIdx}`}
            id={`branch-sec-${sectionIndex}`}
            className={`sen-branch-section ${sectionIndex === 1 ? 'is-first' : ''}`}
          >
            {block.heading && (
              <div className="sen-branch-section-head" data-reveal>
                <div className="sen-branch-section-label">
                  <span className="sen-branch-pointer-dot" aria-hidden="true" />
                  <span>Section {secNum}</span>
                </div>
                <h2>{block.heading}</h2>
                <div className="sen-branch-heading-rule" aria-hidden="true" />
                {block.subtitle && <p className="sen-branch-section-lead">{block.subtitle}</p>}
              </div>
            )}

            {block.cards.length > 0 && (
              <div className={cardGridClass}>
                {block.cards.map((card, cIdx) => {
                  const isFeaturedDark = cIdx === 0 && cardCount >= 2;
                  const spanClass =
                    cIdx === 0 && isFullLead
                      ? 'is-bento-full'
                      : cIdx === 0 && isWideLead
                        ? 'is-bento-wide'
                        : '';
                  return (
                    <article
                      key={`${card.title}-${cIdx}`}
                      className={`sen-info-card sen-hover-card sen-branch-card ${isFeaturedDark ? 'is-featured-dark' : ''} ${spanClass}`}
                      data-reveal
                      data-reveal-dir={cIdx % 3 === 0 ? 'left' : cIdx % 3 === 1 ? 'up' : 'right'}
                    >
                      <span className="sen-branch-card-watermark" aria-hidden="true">
                        {String(cIdx + 1).padStart(2, '0')}
                      </span>
                      <div className="sen-branch-card-top">
                        <span className="sen-branch-card-pointer" aria-hidden="true">
                          ▸
                        </span>
                        <span className="sen-branch-card-num">{String(cIdx + 1).padStart(2, '0')}</span>
                      </div>
                      <h3>{card.title}</h3>
                      {card.description && <p className="sen-branch-card-desc">{card.description}</p>}
                      {card.bullets.length > 0 && (
                        <ul className="sen-branch-point-list">
                          {card.bullets.map((item, k) => (
                            <li key={k}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {block.groups.length > 0 && (
              <div className="sen-branch-tech-showcase" data-reveal>
                <div className={groupGridClass}>
                  {block.groups.map((grp, gIdx) => (
                    <div key={`${grp.title}-${gIdx}`} className="sen-branch-tech-card">
                      <div className="sen-branch-tech-head">
                        <span className="sen-branch-card-pointer is-obsidian" aria-hidden="true">
                          ▸
                        </span>
                        <h3>{grp.title}</h3>
                      </div>
                      <ul className="sen-branch-chip-list">
                        {grp.chips.map((chip, cIdx) => (
                          <li key={cIdx} className="sen-branch-chip is-dark-surface">
                            <span className="sen-branch-chip-dot" aria-hidden="true" />
                            <span>{chip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {block.tags.length > 0 && (
              <div className="sen-branch-tag-row" data-reveal>
                {block.tags.map((tag, tIdx) => (
                  <span key={tIdx} className="sen-branch-chip">
                    <span className="sen-branch-chip-dot" aria-hidden="true" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            )}

            {block.notes.length > 0 && (
              <div className="sen-branch-notes" data-reveal>
                {block.notes.map((n, nIdx) =>
                  n.bullets ? (
                    <ul key={nIdx} className="sen-branch-point-list">
                      {n.bullets.map((it, k) => (
                        <li key={k}>{it}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={nIdx} className="sen-branch-note-text">
                      {n.text}
                    </p>
                  )
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function normalizeInternalPath(rawUrl) {
  if (!rawUrl) return null;
  const trimmed = String(rawUrl).trim();
  if (trimmed === '#' || trimmed === '') return null;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
  if (/^https?:\/\/(www\.)?senchola\.com/i.test(trimmed)) {
    const pathPart = trimmed.replace(/^https?:\/\/(www\.)?senchola\.com/i, '').replace(/^\/+|\/+$/g, '');
    if (!pathPart) return '/';
    if (
      [
        'company',
        'contact',
        'career',
        'blog',
        'privacy-policy',
        'cookie-policy',
        'refund-policy',
        'services',
        'solutions',
        'technologies',
        'industries',
        'site-view',
      ].includes(pathPart)
    ) {
      return `/${pathPart}`;
    }
    return `/page/${pathPart}`;
  }
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

const DIRECTORY_META = {
  services: {
    title: 'Software Development & Engineering Services',
    description:
      'Browse all Senchola software engineering, cloud, DevOps, QA testing, eCommerce, data engineering, and AI/ML services.',
  },
  solutions: {
    title: 'Enterprise Software Solutions',
    description:
      'Explore Senchola CRM, Workforce Management, HRM, Supply Chain, Fleet, Operations, Asset Management, and CMS solutions.',
  },
  technologies: {
    title: 'Technologies, Frameworks & Cloud Platforms',
    description:
      'Explore Senchola expertise across Java Full Stack, Spring Boot, ReactJS, Angular, Node.js, Python, .NET, Flutter, AI/ML, IoT, Blockchain, AWS, Azure, and Google Cloud.',
  },
  industries: {
    title: 'Industries We Serve',
    description:
      'Industry-specific software engineering for Banking & Finance, Logistics & Transport, Retail & eCommerce, Healthcare, Education, and Startups.',
  },
};

export default function DynamicWpPage({ forcedSlug = null, directoryCategory = null }) {
  const { slug: paramSlug } = useParams();
  const slug = forcedSlug || paramSlug;
  const isDirectoryMode = Boolean(directoryCategory && !slug) || slug === 'technologies';

  const [activeCategory, setActiveCategory] = useState(
    slug === 'technologies' ? 'technologies' : directoryCategory || 'services'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [pages, setPages] = useState(sitePages);

  const localMatch = useMemo(() => (slug ? pages.find((p) => p.slug === slug) : null), [pages, slug]);
  const [pageData, setPageData] = useState(localMatch || null);

  useEffect(() => {
    if (!isDirectoryMode && localMatch) return undefined;
    let active = true;
    fetchAllPages()
      .then((remote) => {
        if (active && Array.isArray(remote) && remote.length > 0) {
          setPages(remote);
        }
      })
      .catch(() => {
        // Fallback dataset already loaded
      });
    return () => {
      active = false;
    };
  }, [isDirectoryMode, localMatch]);

  useEffect(() => {
    if (slug === 'technologies') {
      setActiveCategory('technologies');
    } else if (directoryCategory) {
      setActiveCategory(directoryCategory);
    }
  }, [directoryCategory, slug]);

  useEffect(() => {
    setPageData(localMatch || null);
    let active = true;
    if (slug && !isDirectoryMode) {
      fetchPageBySlug(slug)
        .then((remote) => {
          if (!active || !remote || remote.slug !== slug) return;
          const isSamePayload =
            localMatch &&
            remote.title === localMatch.title &&
            remote.seoDescription === localMatch.seoDescription &&
            JSON.stringify(remote.blocks) === JSON.stringify(localMatch.blocks);
          if (!isSamePayload) {
            setPageData(remote);
          }
        })
        .catch(() => {
          // Local WordPress-extracted dataset already loaded
        });
    }
    return () => {
      active = false;
    };
  }, [slug, localMatch, isDirectoryMode]);

  if (isDirectoryMode) {
    const meta = DIRECTORY_META[activeCategory] || {
      title: 'Capabilities & Solutions Directory',
      description: 'Complete WordPress-migrated catalog of Senchola Technology Solutions pages.',
    };
    const q = searchTerm.trim().toLowerCase();
    const techSlugsFromGroups = new Set(
      TECHNOLOGY_GROUPS.flatMap((g) => g.items.map((it) => it.path.replace('/page/', '')))
    );

    const filteredPages = pages.filter((p) => {
      if (p.slug === 'technologies' || p.slug === 'home') return false;
      const catMatch =
        activeCategory === 'all'
          ? true
          : activeCategory === 'technologies'
            ? p.category === 'technologies' || techSlugsFromGroups.has(p.slug)
            : p.category === activeCategory;
      const textMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.seoDescription || '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    const techCount = pages.filter(
      (p) => p.slug !== 'technologies' && (p.category === 'technologies' || techSlugsFromGroups.has(p.slug))
    ).length;

    const categories = [
      { id: 'services', label: `Services (${pages.filter((p) => p.category === 'services').length})` },
      { id: 'solutions', label: `Solutions (${pages.filter((p) => p.category === 'solutions').length})` },
      { id: 'technologies', label: `Technologies (${techCount})` },
      { id: 'industries', label: `Industries (${pages.filter((p) => p.category === 'industries').length})` },
      { id: 'all', label: `All Pages (${Math.max(0, pages.length - 2)})` },
    ];

    return (
      <div className="sen-page">
        <SeoHead
          title={`${meta.title} | Senchola Technology Solutions`}
          description={meta.description}
          canonicalPath={`/${activeCategory === 'all' ? 'services' : activeCategory}`}
        />

        <section className="sen-page-banner">
          <div className="sen-container">
            <nav className="sen-breadcrumbs sen-branch-nav" aria-label="Breadcrumb">
              <Link to="/" className="sen-breadcrumb-btn">
                <span aria-hidden="true">⌂</span>
                <span>Home</span>
              </Link>
              <span className="sen-breadcrumb-arrow" aria-hidden="true">
                →
              </span>
              <span className="sen-breadcrumb-current" style={{ textTransform: 'capitalize' }}>
                {activeCategory}
              </span>
            </nav>
            <h1>{meta.title}</h1>
            <p>{meta.description}</p>
          </div>
        </section>

        <section className="sen-section">
          <div className="sen-container">
            <div className="sen-directory-toolbar" data-reveal>
              <div className="sen-filter-bar" role="group" aria-label="Filter directory category">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`sen-chip ${activeCategory === cat.id ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <div className="sen-directory-search">
                <label htmlFor="sen-dir-search" className="sr-only">
                  Search capabilities
                </label>
                <input
                  id="sen-dir-search"
                  type="search"
                  placeholder="Search services, solutions, technologies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {activeCategory === 'technologies' && (
              <div className="sen-tech-groups-grid" style={{ marginBottom: 36 }}>
                {TECHNOLOGY_GROUPS.map((group, idx) => {
                  const items = group.items.filter(
                    (it) => !q || it.label.toLowerCase().includes(q) || it.path.toLowerCase().includes(q)
                  );
                  if (items.length === 0) return null;
                  return (
                    <div
                      key={group.heading}
                      className="sen-info-card"
                      data-reveal
                      data-reveal-dir={idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right'}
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
            )}

            {filteredPages.length === 0 ? (
              <div className="sen-info-card">
                <p style={{ margin: 0 }}>No pages matched &ldquo;{searchTerm}&rdquo;. Try clearing your search filter.</p>
              </div>
            ) : (
              <div className="sen-card-grid">
                {filteredPages.map((p, idx) => (
                  <article
                    key={p.slug}
                    className="sen-info-card sen-job-card sen-hover-card"
                    data-reveal
                    data-reveal-dir={idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right'}
                  >
                    <span className="sen-tag">{p.category}</span>
                    <h2 style={{ fontSize: '1.12rem', margin: '4px 0' }}>{p.title}</h2>
                    {p.seoDescription && (
                      <p style={{ fontSize: '0.9rem', color: 'var(--sen-muted)', margin: 0, flex: 1 }}>
                        {p.seoDescription}
                      </p>
                    )}
                    <Link to={`/page/${p.slug}`} className="sen-inline-link">
                      Explore {p.title} <span className="sen-arrow">→</span>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <ConsultationForm id="consultation" />
      </div>
    );
  }

  const branchHeroMeta = useMemo(() => {
    if (!pageData || isDirectoryMode) {
      return { parsedBlocksList: [], navSections: [], stats: [] };
    }
    const textBlocks = (pageData.blocks || []).filter((b) => b.type === 'text');
    const parsedBlocksList = textBlocks.map((b) => parseBranchBlocks(cleanLines(b.text, pageData), pageData.title));
    const allParsed = parsedBlocksList.flat();
    const sections = allParsed.filter((b) => b.kind === 'section');
    const navSections = sections
      .map((s, idx) => ({ heading: s.heading, index: idx + 1 }))
      .filter((s) => Boolean(s.heading));
    const capCount = sections.reduce((sum, s) => sum + s.cards.length, 0);
    const stackCount = sections.reduce((sum, s) => sum + s.groups.length, 0);
    const stats = [];
    if (sections.length > 0) stats.push({ value: sections.length, label: sections.length === 1 ? 'Focus Section' : 'Focus Sections' });
    if (capCount > 0) stats.push({ value: capCount, label: capCount === 1 ? 'Capability' : 'Capabilities' });
    if (stackCount > 0) stats.push({ value: stackCount, label: stackCount === 1 ? 'Tech Group' : 'Tech Groups' });
    return { parsedBlocksList, navSections, stats };
  }, [pageData, isDirectoryMode]);

  if (!pageData) {
    return (
      <div className="sen-page">
      <section className="sen-section">
        <div className="sen-container">
          <SeoHead title="Explore Solutions & Services | Senchola Technology Solutions" canonicalPath={`/${slug || ''}`} />
          <h1>Page Not Found</h1>
          <p>We could not find &ldquo;{slug}&rdquo;. Browse our complete WordPress-migrated catalog below:</p>
          <div className="sen-card-grid" style={{ marginTop: 24 }}>
            {pages
              .filter((p) => p.slug !== 'home' && p.slug !== 'technologies')
              .slice(0, 18)
              .map((p, idx) => (
              <article
                key={p.slug}
                className="sen-info-card sen-hover-card"
                data-reveal
                data-reveal-dir={idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right'}
              >
                <span className="sen-tag">{p.category}</span>
                <h3 style={{ marginTop: 8 }}>{p.title}</h3>
                <Link to={`/page/${p.slug}`} className="sen-inline-link">
                  View Page <span className="sen-arrow">→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      </div>
    );
  }

  let textBlockCursor = 0;

  return (
    <div className="sen-page">
      <SeoHead
        title={pageData.seoTitle || `${pageData.title} | Senchola Technology Solutions`}
        description={pageData.seoDescription}
        canonicalPath={`/page/${pageData.slug}`}
      />

      <section className="sen-page-banner sen-branch-hero">
        <div className="sen-container">
          <div className="sen-branch-hero-grid">
            <div className="sen-branch-hero-main">
              <nav className="sen-breadcrumbs sen-branch-nav" aria-label="Breadcrumb">
                <Link to="/" className="sen-breadcrumb-btn">
                  <span aria-hidden="true">⌂</span>
                  <span>Home</span>
                </Link>
                <span className="sen-breadcrumb-arrow" aria-hidden="true">
                  →
                </span>
                {['services', 'solutions', 'technologies', 'industries', 'company'].includes(pageData.category) && (
                  <>
                    <Link to={`/${pageData.category}`} className="sen-breadcrumb-btn" style={{ textTransform: 'capitalize' }}>
                      {pageData.category}
                    </Link>
                    <span className="sen-breadcrumb-arrow" aria-hidden="true">
                      →
                    </span>
                  </>
                )}
                <span className="sen-breadcrumb-current">{pageData.title}</span>
              </nav>

              <h1>{pageData.title}</h1>
              {pageData.seoDescription && <p>{pageData.seoDescription}</p>}

              {branchHeroMeta.navSections.length > 1 && (
                <div className="sen-branch-jumpbar" aria-label="Page sections">
                  {branchHeroMeta.navSections.map((sec) => (
                    <a
                      key={sec.index}
                      href={`#branch-sec-${sec.index}`}
                      className="sen-branch-jump-pill"
                      onClick={(e) => {
                        e.preventDefault();
                        const target = document.getElementById(`branch-sec-${sec.index}`);
                        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                    >
                      <span className="sen-branch-jump-num">{String(sec.index).padStart(2, '0')}</span>
                      <span>{sec.heading}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {branchHeroMeta.stats.length > 0 && (
              <aside className="sen-branch-hero-aside" aria-label={`${pageData.title} overview`}>
                <div className="sen-branch-hero-crest">
                  <svg viewBox="0 0 100 100" className="sen-branch-crest-svg" aria-hidden="true">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(94,234,212,0.22)" strokeWidth="1.5" strokeDasharray="5 5" />
                    <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(56,189,248,0.34)" strokeWidth="1.5" />
                  </svg>
                  <span className="sen-branch-crest-mono">{getBranchMonogram(pageData.title)}</span>
                </div>
                <div className="sen-branch-hero-metrics">
                  {branchHeroMeta.stats.map((st) => (
                    <div key={st.label} className="sen-branch-metric">
                      <strong>{String(st.value).padStart(2, '0')}</strong>
                      <span>{st.label}</span>
                    </div>
                  ))}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>

      <section className="sen-section">
        <div className="sen-container">
          {pageData.featuredImage && (
            <img
              src={pageData.featuredImage}
              alt={pageData.title}
              data-reveal
              data-reveal-dir="up"
              style={{ maxHeight: 360, width: '100%', objectFit: 'cover', borderRadius: 12, marginBottom: 28 }}
            />
          )}

          <div className="sen-branch-wrap" data-reveal-once-scope="true">
            {(pageData.blocks || []).map((block, i) => {
              if (block.type === 'heading') {
                return (
                  <div key={i} className="sen-branch-section-head">
                    <h2>{block.text}</h2>
                    <div className="sen-branch-heading-rule" aria-hidden="true" />
                  </div>
                );
              }
              if (block.type === 'text') {
                const parsed = branchHeroMeta.parsedBlocksList[textBlockCursor] || parseBranchBlocks(cleanLines(block.text, pageData), pageData.title);
                textBlockCursor += 1;
                return <div key={i}>{renderStructuredBlocks(parsed, pageData.title)}</div>;
              }
              if (block.type === 'list') {
                return (
                  <ul key={i}>
                    {block.items.map((it, idx) => {
                      const target = normalizeInternalPath(it.link);
                      if (!target) return <li key={idx}>{it.text}</li>;
                      if (target.startsWith('http')) {
                        return (
                          <li key={idx}>
                            <a href={target} target="_blank" rel="noopener noreferrer">
                              {it.text}
                            </a>
                          </li>
                        );
                      }
                      return (
                        <li key={idx}>
                          <Link to={target}>{it.text}</Link>
                        </li>
                      );
                    })}
                  </ul>
                );
              }
              if (block.type === 'accordion') {
                return (
                  <div key={i} className="sen-faq-list" style={{ margin: '24px 0' }}>
                    {block.items.map((it, idx) => (
                      <details key={idx} className="sen-faq-item" open={idx === 0}>
                        <summary className="sen-faq-trigger">{it.title}</summary>
                        <div className="sen-faq-answer">
                          <p>{it.content}</p>
                        </div>
                      </details>
                    ))}
                  </div>
                );
              }
              if (block.type === 'card') {
                return (
                  <div key={i} className="sen-info-card" style={{ marginBottom: 16 }}>
                    {block.title && <h3>{block.title}</h3>}
                    {block.description && <p>{block.description}</p>}
                  </div>
                );
              }
              if (block.type === 'image' && block.url) {
                return (
                  <img
                    key={i}
                    src={block.url}
                    alt={block.alt || pageData.title}
                    style={{ borderRadius: 10, margin: '18px 0', maxHeight: 360, objectFit: 'contain' }}
                  />
                );
              }
              return null;
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
