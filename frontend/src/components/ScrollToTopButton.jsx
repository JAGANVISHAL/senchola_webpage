import React, { useEffect, useRef, useState } from 'react';

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const next = (window.scrollY || 0) > 240;
      if (next !== visibleRef.current) {
        visibleRef.current = next;
        setVisible(next);
      }
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(sync);
      }
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleClick = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      className={`sen-back-to-top${visible ? ' is-visible' : ''}`}
      onClick={handleClick}
      aria-label="Scroll back to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
    >
      <img
        src="/media/senchola-arrow-web.png"
        alt=""
        aria-hidden="true"
        className="sen-back-to-top-icon"
      />
    </button>
  );
}
