import React, { useEffect, useRef } from 'react';

export default function InteractiveMarquee({
  direction = 'rtl',
  durationSec = 180,
  viewportClassName,
  trackClassName,
  ariaLabel,
  children,
}) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return undefined;

    const measureLoopWidth = () => {
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap || '0') || 0;
      const half = (track.scrollWidth + gap) / 2;
      return half > 0 ? half : 0;
    };

    let loopWidth = measureLoopWidth();
    let offset = direction === 'ltr' && loopWidth > 0 ? -loopWidth * 0.5 : 0;
    let manualPending = 0;
    let hovered = viewport.matches(':hover');
    let inViewport = true;
    let lastTime = performance.now();
    let rafId = 0;

    const wrapOffset = () => {
      if (loopWidth <= 0) return;
      while (offset <= -loopWidth) offset += loopWidth;
      while (offset > 0) offset -= loopWidth;
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const shouldRun = () => inViewport && !document.hidden && (!hovered || Math.abs(manualPending) > 0);

    const startLoop = () => {
      if (!rafId && shouldRun()) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now) => {
      rafId = 0;
      if (!shouldRun()) return;

      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (loopWidth <= 0) {
        loopWidth = measureLoopWidth();
        if (direction === 'ltr' && loopWidth > 0 && offset === 0) {
          offset = -loopWidth * 0.5;
        }
      }

      if (Math.abs(manualPending) > 0.25) {
        const glide = manualPending * 0.22;
        offset += glide;
        manualPending -= glide;
      } else if (manualPending !== 0) {
        offset += manualPending;
        manualPending = 0;
      }

      if (!hovered && loopWidth > 0) {
        const pxPerSec = loopWidth / durationSec;
        offset += (direction === 'rtl' ? -1 : 1) * pxPerSec * dt;
      }

      wrapOffset();
      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      if (shouldRun()) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMouseEnter = () => {
      hovered = true;
    };

    const onMouseLeave = () => {
      hovered = false;
      startLoop();
    };

    const onWheel = (e) => {
      const hasHorizontalDelta =
        !e.shiftKey && Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 0.5;
      if (!e.shiftKey && !hasHorizontalDelta) return;

      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!raw) return;

      e.preventDefault();
      hovered = true;
      const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      manualPending -= raw * scale * 1.15;
      startLoop();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          inViewport = Boolean(entry.isIntersecting);
          if (inViewport) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: '140px 0px' }
      );
      io.observe(viewport);
    }

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        const nextWidth = measureLoopWidth();
        if (nextWidth > 0) {
          loopWidth = nextWidth;
          wrapOffset();
        }
      });
      ro.observe(track);
    }

    viewport.addEventListener('mouseenter', onMouseEnter);
    viewport.addEventListener('mouseleave', onMouseLeave);
    viewport.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('visibilitychange', onVisibilityChange);
    startLoop();

    return () => {
      viewport.removeEventListener('mouseenter', onMouseEnter);
      viewport.removeEventListener('mouseleave', onMouseLeave);
      viewport.removeEventListener('wheel', onWheel);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      stopLoop();
    };
  }, [direction, durationSec]);

  return (
    <div ref={viewportRef} className={viewportClassName} aria-label={ariaLabel}>
      <div ref={trackRef} className={trackClassName}>
        {children}
      </div>
    </div>
  );
}
