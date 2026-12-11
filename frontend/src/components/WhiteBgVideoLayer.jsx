import React, { useEffect, useRef } from 'react';
import { VIDEO_ASSETS, handleVideoError } from '../config/mediaConfig';

export default function WhiteBgVideoLayer() {
  const videoRef = useRef(null);

  const ensurePlayback = (vid) => {
    if (!vid) return;
    vid.defaultMuted = true;
    vid.muted = true;
    if (typeof document === 'undefined' || !document.hidden) {
      vid.play().catch(() => {});
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const vid = videoRef.current;
    if (!vid) return undefined;

    ensurePlayback(vid);

    const onVisibilityChange = () => {
      if (document.hidden) {
        vid.pause();
      } else {
        ensurePlayback(vid);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  return (
    <div className="sen-white-bg-video-layer" aria-hidden="true">
      <video
        ref={videoRef}
        src={VIDEO_ASSETS.bgPattern.url}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="sen-white-bg-video"
        onCanPlay={(e) => ensurePlayback(e.currentTarget)}
        onError={(e) => handleVideoError(e.currentTarget, VIDEO_ASSETS.bgPattern.fallbackPath)}
      />
    </div>
  );
}
