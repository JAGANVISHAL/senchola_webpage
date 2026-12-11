const readEnvUrl = (rawValue, localFallback) => {
  const trimmed = typeof rawValue === 'string' ? rawValue.trim() : '';
  return trimmed || localFallback;
};

export const VIDEO_ASSETS = {
  logoTransparent: {
    url: readEnvUrl(import.meta.env?.VITE_INTRO_LOGO_VIDEO_URL, '/media/senchola-premium-transparent.webm'),
    fallbackPath: '/media/senchola-premium-transparent.webm',
  },
  bgPattern: {
    url: readEnvUrl(import.meta.env?.VITE_BG_PATTERN_VIDEO_URL, '/media/symbols-arrow-4k.mp4'),
    fallbackPath: '/media/symbols-arrow-4k.mp4',
  },
  heroBanner: {
    url: readEnvUrl(import.meta.env?.VITE_HERO_VIDEO_URL, '/media/2024/04/home-video.mp4'),
    fallbackPath: '/media/2024/04/home-video.mp4',
  },
};

/**
 * Falls back from an online video URL to the local asset once before invoking onExhausted.
 */
export function handleVideoError(videoEl, fallbackPath, onExhausted) {
  if (!videoEl) return;
  if (fallbackPath && videoEl.dataset.fallbackApplied !== '1') {
    const currentSrc = videoEl.getAttribute('src') || '';
    if (currentSrc !== fallbackPath) {
      videoEl.dataset.fallbackApplied = '1';
      videoEl.src = fallbackPath;
      videoEl.load();
      return;
    }
  }
  if (typeof onExhausted === 'function') {
    onExhausted(videoEl);
  }
}
