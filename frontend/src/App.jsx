import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import IntroSplash from './components/IntroSplash';
import PrivacyNoticeBar from './components/PrivacyNoticeBar';
import ScrollToTopButton from './components/ScrollToTopButton';
import WhatsAppButton from './components/WhatsAppButton';
import WhiteBgVideoLayer from './components/WhiteBgVideoLayer';
import useScrollReveal from './hooks/useScrollReveal';
import SencholaHome from './pages/SencholaHome';
import './pages/SencholaHome.css';

const DynamicWpPage = lazy(() => import('./pages/DynamicWpPage'));
const BlogListPage = lazy(() => import('./pages/BlogListPage'));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage'));
const CareerPage = lazy(() => import('./pages/CareerPage'));
const JobApplicationPage = lazy(() => import('./pages/JobApplicationPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const CompanyPage = lazy(() => import('./pages/CompanyPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const SitePreferencesPage = lazy(() => import('./pages/SitePreferencesPage'));
const RefundPolicyPage = lazy(() => import('./pages/RefundPolicyPage'));
const SiteViewPage = lazy(() => import('./pages/SiteViewPage'));

function isBrowserReload() {
  if (typeof window === 'undefined' || typeof performance === 'undefined') return false;
  const navEntries =
    typeof performance.getEntriesByType === 'function' ? performance.getEntriesByType('navigation') : [];
  return (
    (navEntries[0] && navEntries[0].type === 'reload') ||
    (performance.navigation && performance.navigation.type === 1)
  );
}

function ScrollBehaviorManager() {
  const { pathname } = useLocation();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isRouteTransition = prevPathRef.current !== pathname;
    if (isRouteTransition) {
      prevPathRef.current = pathname;
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'auto';
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const isHomePage = pathname === '/' || pathname === '/home';
    if (isBrowserReload()) {
      if (isHomePage) {
        if ('scrollRestoration' in window.history) {
          window.history.scrollRestoration = 'manual';
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'auto';
      }
    }
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      if (e.key !== 'Home' && e.key !== 'End') return;
      const target = e.target;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      const maxScroll = Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      );
      window.scrollTo({
        top: e.key === 'Home' ? 0 : maxScroll,
        behavior: 'instant',
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const [introSettled, setIntroSettled] = useState(() => typeof window === 'undefined');
  const [introDone, setIntroDone] = useState(() => typeof window === 'undefined');
  useScrollReveal(pathname);

  return (
    <div className={`sen-app-shell${!introSettled ? ' is-intro-active' : ''}`}>
      <WhiteBgVideoLayer />
      <ScrollBehaviorManager />
      <IntroSplash onSettling={() => setIntroSettled(true)} onComplete={() => setIntroDone(true)} />
      <Header />
      <main id="main-content" key={pathname} className="sen-main sen-route-enter">
        <Suspense
          fallback={
            <div className="sen-route-loading" role="status" aria-live="polite">
              <div className="sen-loader-card">
                <div className="sen-loader-emblem" aria-hidden="true" />
                <div className="sen-loader-label">Loading Senchola Experience</div>
                <div className="sen-loader-track" aria-hidden="true">
                  <div className="sen-loader-fill" />
                </div>
              </div>
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<SencholaHome />} />
            <Route path="/home" element={<SencholaHome />} />
            <Route path="/site-view" element={<SiteViewPage />} />
            <Route path="/services" element={<DynamicWpPage directoryCategory="services" />} />
            <Route path="/solutions" element={<DynamicWpPage directoryCategory="solutions" />} />
            <Route path="/technologies" element={<DynamicWpPage directoryCategory="technologies" />} />
            <Route path="/industries" element={<DynamicWpPage directoryCategory="industries" />} />
            <Route path="/page/:slug" element={<DynamicWpPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/career" element={<CareerPage />} />
            <Route path="/job-openings" element={<CareerPage />} />
            <Route path="/job-application" element={<JobApplicationPage />} />
            <Route path="/apply" element={<JobApplicationPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/company" element={<CompanyPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/cookie-policy" element={<SitePreferencesPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/:slug" element={<DynamicWpPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <div className="sen-floating-actions">
        <WhatsAppButton />
        <ScrollToTopButton />
      </div>
      <PrivacyNoticeBar canShowPrompt={introDone} />
    </div>
  );
}
