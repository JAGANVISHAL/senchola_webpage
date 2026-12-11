import React, { useEffect, useRef, useState } from 'react';
import { VIDEO_ASSETS, handleVideoError } from '../config/mediaConfig';

const INTRO_VIDEO_SPEED = 1.65;

export default function IntroSplash({ onSettling, onComplete }) {
  const [phase, setPhase] = useState(() => (typeof window === 'undefined' ? 'done' : 'hold'));
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef(null);
  const logoRef = useRef(null);
  const [logoStyle, setLogoStyle] = useState({
    transform: 'translate3d(calc(-50% + 0px), calc(-50% + 0px), 0) scale(1)',
    opacity: 1,
  });

  const applyIntroPlaybackSpeed = (el) => {
    if (!el) return;
    el.defaultPlaybackRate = INTRO_VIDEO_SPEED;
    el.playbackRate = INTRO_VIDEO_SPEED;
  };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    applyIntroPlaybackSpeed(videoRef.current);

    let rafId = 0;
    const moveTimer = setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        const target = document.querySelector('.sen-header .sen-logo-link');
        const startRect = logoRef.current?.getBoundingClientRect();
        const startCenterX = startRect ? startRect.left + startRect.width / 2 : window.innerWidth / 2;
        const startCenterY = startRect ? startRect.top + startRect.height / 2 : window.innerHeight / 2;
        const startWidth = startRect && startRect.width > 0 ? startRect.width : Math.min(340, window.innerWidth * 0.72);

        if (target) {
          const rect = target.getBoundingClientRect();
          const targetCenterX = rect.left + rect.width / 2;
          const targetCenterY = rect.top + rect.height / 2;
          const targetWidth = rect.width > 20 ? rect.width : 149;
          const dx = targetCenterX - startCenterX;
          const dy = targetCenterY - startCenterY;
          const scale = targetWidth / startWidth;
          setLogoStyle({
            transform: `translate3d(calc(-50% + ${dx.toFixed(2)}px), calc(-50% + ${dy.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`,
            opacity: 1,
          });
        } else {
          const dx = 94 - startCenterX;
          const dy = 38 - startCenterY;
          const scale = 149 / startWidth;
          setLogoStyle({
            transform: `translate3d(calc(-50% + ${dx.toFixed(2)}px), calc(-50% + ${dy.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`,
            opacity: 1,
          });
        }
        setPhase('moving');
      });
    }, 1900);

    const fadeTimer = setTimeout(() => {
      setPhase('fading');
    }, 2450);

    const settleTimer = setTimeout(() => {
      setPhase('settling');
      if (onSettling) onSettling();
      setLogoStyle((prev) => ({ ...prev, opacity: 0 }));
    }, 4720);

    const doneTimer = setTimeout(() => {
      setPhase('done');
      if (onComplete) onComplete();
    }, 5080);

    return () => {
      clearTimeout(moveTimer);
      clearTimeout(fadeTimer);
      clearTimeout(settleTimer);
      clearTimeout(doneTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (phase === 'done') return null;

  const isBackdropFading = phase === 'fading' || phase === 'settling';

  return (
    <div
      className={`sen-intro-overlay phase-${phase}`}
      aria-hidden="true"
    >
      <div className={`sen-intro-backdrop ${isBackdropFading ? 'is-fading' : ''}`} />
      <div ref={logoRef} className="sen-intro-logo" style={logoStyle}>
        {!videoFailed ? (
          <video
            ref={videoRef}
            src={VIDEO_ASSETS.logoTransparent.url}
            autoPlay
            loop
            muted
            playsInline
            className="sen-intro-video"
            onLoadedMetadata={(e) => applyIntroPlaybackSpeed(e.currentTarget)}
            onPlay={(e) => applyIntroPlaybackSpeed(e.currentTarget)}
            onError={(e) =>
              handleVideoError(e.currentTarget, VIDEO_ASSETS.logoTransparent.fallbackPath, () =>
                setVideoFailed(true)
              )
            }
          />
        ) : (
          <img
            src="/media/2023/03/senchola-logo.png"
            alt="Senchola"
            className="sen-intro-fallback-img"
          />
        )}
      </div>
      <div className={`sen-intro-bar-wrap${phase !== 'hold' ? ' is-hidden' : ''}`}>
        <div className="sen-intro-bar-fill" />
      </div>
    </div>
  );
}
