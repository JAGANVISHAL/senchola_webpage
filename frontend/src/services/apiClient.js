const API_BASE = '/api';
const GET_CACHE_TTL_MS = 60_000;
const MAX_CACHE_ENTRIES = 200;
const getResponseCache = new Map();
const inflightGetRequests = new Map();

async function fetchJsonRaw(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      ...options,
      signal: controller.signal,
    });
    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();
    if (!res.ok) {
      const err = new Error(typeof data === 'object' && data?.message ? data.message : `HTTP ${res.status}`);
      err.status = res.status;
      err.isBackendUnavailable =
        res.status >= 502 || ((res.status === 404 || res.status === 405) && !contentType.includes('application/json'));
      throw err;
    }
    return data;
  } catch (err) {
    if (err && typeof err === 'object' && err.status === undefined) {
      err.isBackendUnavailable = true;
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

async function requestJson(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  if (method !== 'GET') {
    return fetchJsonRaw(path, options);
  }

  const cached = getResponseCache.get(path);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  if (inflightGetRequests.has(path)) {
    return inflightGetRequests.get(path);
  }

  const promise = fetchJsonRaw(path, options)
    .then((data) => {
      if (getResponseCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = getResponseCache.keys().next().value;
        if (oldestKey !== undefined) getResponseCache.delete(oldestKey);
      }
      getResponseCache.set(path, { data, expiresAt: Date.now() + GET_CACHE_TTL_MS });
      return data;
    })
    .finally(() => {
      inflightGetRequests.delete(path);
    });

  inflightGetRequests.set(path, promise);
  return promise;
}

export async function fetchAllPages(category, q) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (q) params.set('q', q);
  const qs = params.toString();
  return requestJson(`/content/pages${qs ? `?${qs}` : ''}`);
}

export async function fetchPageBySlug(slug) {
  return requestJson(`/content/pages/${encodeURIComponent(slug)}`);
}

export async function fetchAllJobs() {
  return fetchJsonRaw(`/content/jobs?_=${Date.now()}`, { cache: 'no-store' });
}

export async function fetchAllBlogs() {
  return requestJson('/content/blogs');
}

export async function fetchBlogBySlug(slug) {
  return requestJson(`/content/blogs/${encodeURIComponent(slug)}`);
}

export async function submitConsultation(formData) {
  return requestJson('/inquiries/consultations', {
    method: 'POST',
    body: formData,
  });
}

export async function submitJobApplication(formData) {
  return requestJson('/inquiries/job-applications', {
    method: 'POST',
    body: formData,
  });
}

export async function submitRefundRequest(payload) {
  return requestJson('/inquiries/refund-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function saveCookieConsent(preferences) {
  return requestJson('/cookies/consent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(preferences),
  });
}
