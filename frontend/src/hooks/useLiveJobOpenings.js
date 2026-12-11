import { useEffect, useState } from 'react';
import jobOpeningsFallback from '../data/jobOpenings.json';
import { fetchAllJobs } from '../services/apiClient';

/**
 * Keeps job openings synchronized with the Admin Portal in real time across
 * same-origin browser tabs (BroadcastChannel / storage events), tab focus,
 * and lightweight visible-tab polling — without requiring a manual page refresh.
 */
export function useLiveJobOpenings() {
  const [jobs, setJobs] = useState(jobOpeningsFallback);

  useEffect(() => {
    let mounted = true;
    const loadLatest = () => {
      fetchAllJobs()
        .then((remoteJobs) => {
          if (mounted && Array.isArray(remoteJobs)) {
            setJobs(remoteJobs);
          }
        })
        .catch(() => {
          // Retain current / fallback dataset when backend is offline
        });
    };

    loadLatest();

    const onFocus = () => loadLatest();
    const onVisibility = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        loadLatest();
      }
    };
    const onStorage = (e) => {
      if (e.key === 'senchola_jobs_updated_at') {
        loadLatest();
      }
    };

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('senchola-content-sync');
        channel.onmessage = (msg) => {
          if (msg?.data?.type === 'jobs-updated') {
            loadLatest();
          }
        };
      }
    } catch {
      channel = null;
    }

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('storage', onStorage);

    const pollId = window.setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) {
        loadLatest();
      }
    }, 6000);

    return () => {
      mounted = false;
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('storage', onStorage);
      window.clearInterval(pollId);
      if (channel) {
        try {
          channel.close();
        } catch {
          // Ignore close failures
        }
      }
    };
  }, []);

  return jobs;
}
