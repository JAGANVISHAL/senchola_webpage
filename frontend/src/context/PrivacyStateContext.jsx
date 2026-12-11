import React, { createContext, useContext, useEffect, useState } from 'react';
import { saveCookieConsent } from '../services/apiClient';

const SESSION_GATE_KEY = 'senchola_session_cookie_gate_v2';
const PREFS_STORAGE_KEY = 'senchola_cookie_prefs_v2';

const DEFAULT_PREFS = {
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
  consentedAt: null,
};

const PrivacyStateContext = createContext(null);

export function PrivacyStateProvider({ children }) {
  const [preferences, setPreferences] = useState(DEFAULT_PREFS);
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    try {
      const savedPrefs = localStorage.getItem(PREFS_STORAGE_KEY);
      if (savedPrefs) {
        const parsed = JSON.parse(savedPrefs);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          setPreferences({ ...DEFAULT_PREFS, ...parsed, necessary: true });
        }
      }
      const respondedThisSession = sessionStorage.getItem(SESSION_GATE_KEY);
      setShowBanner(!respondedThisSession);
    } catch {
      setShowBanner(true);
    }
    setMounted(true);
  }, []);

  const persistPreferences = async (next) => {
    const record = { ...next, necessary: true, consentedAt: new Date().toISOString() };
    setPreferences(record);
    setShowBanner(false);
    setShowModal(false);
    try {
      sessionStorage.setItem(SESSION_GATE_KEY, record.consentedAt);
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(record));
      document.cookie = `senchola_consent=${encodeURIComponent(
        JSON.stringify({ f: record.functional, a: record.analytics, m: record.marketing })
      )}; path=/; max-age=15552000; SameSite=Lax`;
    } catch {
      // Ignore storage write errors
    }
    try {
      await saveCookieConsent(record);
    } catch {
      // Offline / frontend-only fallback already persisted locally
    }
  };

  return (
    <PrivacyStateContext.Provider
      value={{
        mounted,
        preferences,
        showBanner,
        showModal,
        openModal: () => setShowModal(true),
        closeModal: () => setShowModal(false),
        acceptAll: () =>
          persistPreferences({ necessary: true, functional: true, analytics: true, marketing: true }),
        rejectNonEssential: () =>
          persistPreferences({ necessary: true, functional: false, analytics: false, marketing: false }),
        saveCustom: (custom) => persistPreferences(custom),
      }}
    >
      {children}
    </PrivacyStateContext.Provider>
  );
}

export function usePrivacyPreferences() {
  const ctx = useContext(PrivacyStateContext);
  if (!ctx) throw new Error('usePrivacyPreferences must be used within PrivacyStateProvider');
  return ctx;
}
