import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HEADER_NAV } from '../data/homeData';
import TechIcon, { isTechnologyPath } from './TechIcon';
import { VIDEO_ASSETS, handleVideoError } from '../config/mediaConfig';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [routePulseKey, setRoutePulseKey] = useState(0);
  const progressBarRef = useRef(null);
  const scrolledRef = useRef(false);
  const openTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const prevPathRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    if (prevPathRef.current && prevPathRef.current !== location.pathname) {
      setRoutePulseKey((k) => k + 1);
    }
    prevPathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let rafId = 0;
    let cachedMaxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);

    const recalcBounds = () => {
      cachedMaxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    const updateProgress = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      const nextScrolled = y > 16;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }
      const progress = cachedMaxScroll > 0 ? Math.min(Math.max(y / cachedMaxScroll, 0), 1) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(recalcBounds);
      ro.observe(document.documentElement);
    }

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', recalcBounds, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', recalcBounds);
    };
  }, [location.pathname]);

  const clearHoverTimers = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => () => clearHoverTimers(), []);

  const closeMenus = () => {
    clearHoverTimers();
    setMobileOpen(false);
    setOpenDropdown(null);
  };

  const handleLogoClick = () => {
    closeMenus();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleMenuMouseEnter = (label) => {
    clearHoverTimers();
    openTimerRef.current = setTimeout(() => {
      setOpenDropdown(label);
    }, 180);
  };

  const handleMenuMouseLeave = () => {
    clearHoverTimers();
    closeTimerRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 200);
  };

  const handleGetStarted = (e) => {
    closeMenus();
    if (location.pathname === '/') {
      const el = document.getElementById('consultation');
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className={`sen-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="sen-container sen-header-inner">
        <Link to="/" className="sen-logo-link" onClick={handleLogoClick} aria-label="Senchola Technology Solutions Home">
          <video
            src={VIDEO_ASSETS.logoTransparent.url}
            autoPlay
            loop
            muted
            playsInline
            className="sen-logo-video"
            aria-label="Senchola Technology Solutions"
            onError={(e) =>
              handleVideoError(e.currentTarget, VIDEO_ASSETS.logoTransparent.fallbackPath, (el) => {
                el.style.display = 'none';
                const fallbackImg = el.nextElementSibling;
                if (fallbackImg) fallbackImg.style.display = 'block';
              })
            }
          />
          <img
            src="/media/2023/03/senchola-logo.png"
            alt="Senchola Technology Solutions"
            className="sen-logo-img"
            style={{ display: 'none' }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const fallback = e.currentTarget.nextElementSibling;
              if (fallback) fallback.style.display = 'inline-flex';
            }}
          />
          <span className="sen-logo-fallback" style={{ display: 'none' }}>
            <span className="sen-logo-mark" aria-hidden="true" />
            <span>senchola</span>
          </span>
        </Link>

        <nav className={`sen-nav ${mobileOpen ? 'is-open' : ''}`} aria-label="Main Navigation">
          <ul className="sen-nav-list">
            {HEADER_NAV.map((item) => {
              const groups = item.groups || [];
              const hasChildren = groups.length > 0;
              const isExpanded = openDropdown === item.label;
              return (
                <li
                  key={item.label}
                  className={`sen-nav-item ${hasChildren ? 'has-dropdown' : ''}`}
                  onMouseEnter={() => hasChildren && handleMenuMouseEnter(item.label)}
                  onMouseLeave={() => hasChildren && handleMenuMouseLeave()}
                >
                  <div className="sen-nav-trigger">
                    <Link
                      to={item.path}
                      className={`sen-nav-link ${location.pathname === item.path ? 'is-current' : ''}`}
                      onClick={closeMenus}
                    >
                      {item.label}
                    </Link>
                    {hasChildren && (
                      <button
                        type="button"
                        className="sen-dropdown-toggle"
                        aria-label={`Toggle ${item.label} menu`}
                        aria-expanded={isExpanded}
                        onClick={() => setOpenDropdown(isExpanded ? null : item.label)}
                      >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                          <path
                            d="M2.5 4.5L6 8L9.5 4.5"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    )}
                  </div>

                  {hasChildren && (
                    <div
                      className={`sen-dropdown-panel ${item.wide ? 'is-wide' : ''} ${
                        isExpanded ? 'is-visible' : ''
                      }`}
                    >
                      <div
                        className="sen-megamenu-columns"
                        style={{ gridTemplateColumns: `repeat(${Math.min(groups.length, 3)}, minmax(0, 1fr))` }}
                      >
                        {groups.map((group) => (
                          <div key={group.heading} className="sen-megamenu-col">
                            <div className="sen-megamenu-heading">{group.heading}</div>
                            <ul className="sen-megamenu-list">
                              {group.items.map((sub) => (
                                <li key={sub.path + sub.label}>
                                  <Link to={sub.path} className="sen-dropdown-link" onClick={closeMenus}>
                                    {sub.icon ? (
                                      <img
                                        src={sub.icon}
                                        alt=""
                                        className="sen-dropdown-icon"
                                        aria-hidden="true"
                                        loading="lazy"
                                      />
                                    ) : isTechnologyPath(sub.path) ? (
                                      <TechIcon path={sub.path} label={sub.label} className="sen-tech-icon-badge" />
                                    ) : null}
                                    <span className="sen-dropdown-text">
                                      <strong>{sub.label}</strong>
                                      {sub.subtitle && <small>{sub.subtitle}</small>}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <Link to="/contact" className="sen-btn sen-btn-primary sen-mobile-cta" onClick={handleGetStarted}>
            Get Started
          </Link>
        </nav>

        <div className="sen-header-actions">
          <Link to="/contact" className="sen-btn sen-btn-primary sen-desktop-cta" onClick={handleGetStarted}>
            Get Started
          </Link>
          <button
            type="button"
            className="sen-hamburger"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
      {routePulseKey > 0 && <div key={routePulseKey} className="sen-route-beam" aria-hidden="true" />}
      <div className="sen-scroll-track" aria-hidden="true">
        <div ref={progressBarRef} className="sen-scroll-progress" />
      </div>
    </header>
  );
}
