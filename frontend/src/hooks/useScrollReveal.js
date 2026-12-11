import { useEffect } from 'react';

/**
 * Globally animates `[data-reveal]` elements across every page cleanly on scroll
 * (and re-scroll) using two-way enter/exit observers plus a MutationObserver for
 * filtered/dynamic views.
 */
export default function useScrollReveal(routeKey = '') {
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return undefined;
    }

    const observed = new WeakSet();

    const isOnceReveal = (el) =>
      el.hasAttribute('data-reveal-once') || Boolean(el.closest('[data-reveal-once-scope="true"]'));

    const enterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            if (isOnceReveal(entry.target)) {
              enterObserver.unobserve(entry.target);
              exitObserver.unobserve(entry.target);
            }
          }
        });
      },
      { rootMargin: '-12px 0px -32px 0px', threshold: 0.03 }
    );

    const exitObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && !isOnceReveal(entry.target)) {
            entry.target.setAttribute('data-reveal', 'waiting');
          }
        });
      },
      { rootMargin: '60px 0px 60px 0px', threshold: 0 }
    );

    const scanNodes = (initialPass = false) => {
      const nodes = Array.from(document.querySelectorAll('[data-reveal]'));
      const viewportLimit = initialPass ? window.innerHeight * 0.94 : 0;
      nodes.forEach((el, idx) => {
        if (observed.has(el)) return;
        observed.add(el);
        const once = isOnceReveal(el);
        el.style.setProperty('--reveal-delay', `${(idx % 3) * (once ? 45 : 70)}ms`);
        if (initialPass) {
          const rect = el.getBoundingClientRect();
          if (rect.top < viewportLimit && rect.bottom > 0) {
            el.setAttribute('data-reveal', 'visible');
            if (once) return;
          } else {
            el.setAttribute('data-reveal', 'waiting');
          }
        } else {
          el.setAttribute('data-reveal', 'waiting');
        }
        enterObserver.observe(el);
        if (!once) {
          exitObserver.observe(el);
        }
      });
    };

    scanNodes(true);

    let mutationObserver = null;
    let rafScanId = 0;
    if (typeof MutationObserver !== 'undefined') {
      const targetRoot = document.getElementById('main-content') || document.body;
      mutationObserver = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i += 1) {
          if (mutations[i].addedNodes.length > 0) {
            if (!rafScanId) {
              rafScanId = window.requestAnimationFrame(() => {
                rafScanId = 0;
                scanNodes(false);
              });
            }
            break;
          }
        }
      });
      mutationObserver.observe(targetRoot, { childList: true, subtree: true });
    }

    return () => {
      if (rafScanId) window.cancelAnimationFrame(rafScanId);
      enterObserver.disconnect();
      exitObserver.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
    };
  }, [routeKey]);
}
