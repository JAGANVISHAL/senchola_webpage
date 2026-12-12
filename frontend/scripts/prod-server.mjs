import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const PORT = Number(process.env.PORT || 4173);
const BACKEND_HOST = process.env.BACKEND_HOST || '127.0.0.1';
const BACKEND_PORT = Number(process.env.BACKEND_PORT || 8080);

const ALLOWED_METHODS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
const BLOCKED_PROBE_REGEX =
  /(^|\/)(\.env|\.git|\.htaccess|\.htpasswd|wp-admin|wp-login|wp-config|xmlrpc\.php|phpmyadmin|composer\.(json|lock)|package\.json|actuator(\/(?!health$).*)?|swagger-ui|v3\/api-docs)(\/|$)|\.(php|asp|aspx|cgi|sh|bat|cmd|ps1|pl|py|rb|dll|exe|sql|bak|swp|yml|yaml|properties|tar|gz|zip)$/i;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.css', '.json', '.svg', '.xml', '.txt']);
const ramCache = new Map();

function preloadSmallAssets(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      preloadSmallAssets(full);
      continue;
    }
    const stat = fs.statSync(full);
    const ext = path.extname(full).toLowerCase();
    const isMediaDir = full.includes(`${path.sep}media${path.sep}`);
    const maxCacheBytes = isMediaDir ? 256 * 1024 : 3 * 1024 * 1024;
    if (ext !== '.mp4' && ext !== '.webm' && stat.size <= maxCacheBytes) {
      const raw = fs.readFileSync(full);
      const gzip = COMPRESSIBLE_EXTS.has(ext) ? zlib.gzipSync(raw, { level: 6 }) : null;
      const relKey = path.relative(distDir, full).replace(/\\/g, '/');
      ramCache.set(relKey, {
        raw,
        gzip,
        etag: `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`,
        mime: MIME_TYPES[ext] || 'application/octet-stream',
        immutable: full.includes(`${path.sep}assets${path.sep}`),
        isMedia: isMediaDir,
      });
    }
  }
}

preloadSmallAssets(distDir);
const indexEntry = ramCache.get('index.html');
if (!indexEntry) {
  console.error('dist/index.html missing. Run `npm run build` first.');
  process.exit(1);
}

const SPA_CSP =
  "default-src 'self'; " +
  "script-src 'self'; " +
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
  "font-src 'self' https://fonts.gstatic.com data:; " +
  "img-src 'self' data: blob: https:; " +
  "media-src 'self' blob:; " +
  "frame-src 'self' https://www.google.com; " +
  "connect-src 'self'; " +
  "object-src 'none'; " +
  "base-uri 'self'; " +
  "form-action 'self'; " +
  "frame-ancestors 'self'";

const BASE_SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'X-DNS-Prefetch-Control': 'off',
};

const MAX_IN_FLIGHT_PROXY = 2000;
const MAX_UPLOAD_BODY_BYTES = 7 * 1024 * 1024;
const MAX_STANDARD_BODY_BYTES = 1 * 1024 * 1024;
const SUSPICIOUS_QUERY_OR_HEADER =
  /(\$\{(?:jndi|ldap|rmi|dns):|<script|%3cscript|javascript:|vbscript:|data:text\/html|union(?:\+|%20|\s)+select)/i;
let activeProxyRequests = 0;

// Bounded sliding-window flood & brute-force rate limiter per client IP
const RATE_WINDOW_MS = 60_000;
const MAX_TRACKED_KEYS = 25_000;
const rateBuckets = new Map();

function checkRateLimit(bucketKey, limit) {
  const now = Date.now();
  let entry = rateBuckets.get(bucketKey);
  if (!entry || now - entry.windowStart >= RATE_WINDOW_MS) {
    if (rateBuckets.size >= MAX_TRACKED_KEYS) {
      const cutoff = now - RATE_WINDOW_MS;
      for (const [k, v] of rateBuckets.entries()) {
        if (v.windowStart < cutoff) rateBuckets.delete(k);
      }
      if (rateBuckets.size >= MAX_TRACKED_KEYS) {
        rateBuckets.clear();
      }
    }
    entry = { count: 1, windowStart: now };
    rateBuckets.set(bucketKey, entry);
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

setInterval(() => {
  const cutoff = Date.now() - RATE_WINDOW_MS;
  for (const [key, entry] of rateBuckets.entries()) {
    if (entry.windowStart < cutoff) {
      rateBuckets.delete(key);
    }
  }
}, 60_000).unref();

function isPrivateIp(ip) {
  return (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip.startsWith('::ffff:127.') ||
    ip.startsWith('fc') ||
    ip.startsWith('fd')
  );
}

function getClientIp(req) {
  const remote = req.socket?.remoteAddress || 'unknown';
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim() && (remote === 'unknown' || isPrivateIp(remote))) {
    const parts = fwd
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i -= 1) {
      if (!isPrivateIp(parts[i])) {
        return parts[i];
      }
    }
    if (parts.length > 0) return parts[parts.length - 1];
  }
  return remote;
}

const proxyAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 4096,
  maxFreeSockets: 256,
  timeout: 25000,
});

function sendPlainError(res, status, message) {
  const body = Buffer.from(message, 'utf8');
  res.writeHead(status, {
    ...BASE_SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function sendEntry(req, res, entry, status = 200) {
  if (req.headers['if-none-match'] === entry.etag && !entry.mime.startsWith('text/html')) {
    res.writeHead(304, {
      ...BASE_SECURITY_HEADERS,
      ETag: entry.etag,
      'Cache-Control': entry.immutable ? 'public, max-age=2592000, immutable' : 'public, max-age=604800',
    });
    res.end();
    return;
  }

  const acceptGzip = /\bgzip\b/i.test(req.headers['accept-encoding'] || '');
  const useGzip = Boolean(entry.gzip && acceptGzip);
  const body = useGzip ? entry.gzip : entry.raw;
  const cacheControl = entry.immutable
    ? 'public, max-age=2592000, immutable'
    : entry.isMedia
      ? 'public, max-age=604800'
      : 'no-cache';

  const headers = {
    ...BASE_SECURITY_HEADERS,
    'Content-Type': entry.mime,
    'Content-Length': body.length,
    'Cache-Control': cacheControl,
    ETag: entry.etag,
  };
  if (entry.mime.startsWith('text/html')) {
    headers['Content-Security-Policy'] = SPA_CSP;
  }
  if (useGzip) {
    headers['Content-Encoding'] = 'gzip';
    headers.Vary = 'Accept-Encoding';
  }
  res.writeHead(status, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

function streamDiskFile(req, res, fullPath) {
  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      sendEntry(req, res, indexEntry);
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const etag = `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`;
    const baseHeaders = {
      ...BASE_SECURITY_HEADERS,
      'Content-Type': mime,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=604800',
      ETag: etag,
    };

    const rangeHeader = req.headers.range;
    if (!rangeHeader && req.headers['if-none-match'] === etag) {
      res.writeHead(304, baseHeaders);
      res.end();
      return;
    }

    if (rangeHeader) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader);
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
        if (start >= stat.size || start > end) {
          res.writeHead(416, { ...BASE_SECURITY_HEADERS, 'Content-Range': `bytes */${stat.size}` });
          res.end();
          return;
        }
        res.writeHead(206, {
          ...baseHeaders,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Content-Length': end - start + 1,
        });
        if (req.method === 'HEAD') return res.end();
        const stream = fs.createReadStream(fullPath, { start, end });
        res.on('close', () => stream.destroy());
        stream.pipe(res);
        return;
      }
    }

    res.writeHead(200, { ...baseHeaders, 'Content-Length': stat.size });
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(fullPath);
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  });
}

function proxyToGateway(req, res, reqPath) {
  const isInquiryUpload = reqPath.startsWith('/api/inquiries/');
  const maxBodyBytes = isInquiryUpload ? MAX_UPLOAD_BODY_BYTES : MAX_STANDARD_BODY_BYTES;
  const contentLen = Number(req.headers['content-length']);
  if (Number.isFinite(contentLen) && contentLen > maxBodyBytes) {
    sendPlainError(res, 413, 'Payload Too Large');
    return;
  }

  if (activeProxyRequests >= MAX_IN_FLIGHT_PROXY) {
    res.writeHead(503, {
      ...BASE_SECURITY_HEADERS,
      'Retry-After': '5',
      'Content-Type': 'application/json',
    });
    res.end(JSON.stringify({ message: 'Server busy under heavy load. Please retry shortly.' }));
    return;
  }

  activeProxyRequests += 1;
  let slotReleased = false;
  const releaseSlot = () => {
    if (!slotReleased) {
      slotReleased = true;
      activeProxyRequests = Math.max(0, activeProxyRequests - 1);
    }
  };

  const clientIp = getClientIp(req);
  const originalHost = req.headers.host || `127.0.0.1:${PORT}`;
  const headers = {
    ...req.headers,
    host: `${BACKEND_HOST}:${BACKEND_PORT}`,
    'x-forwarded-for': clientIp,
    'x-forwarded-host': originalHost,
    'x-forwarded-proto': 'http',
  };
  const upstreamReq = http.request(
    {
      hostname: BACKEND_HOST,
      port: BACKEND_PORT,
      path: req.url,
      method: req.method,
      headers,
      agent: proxyAgent,
    },
    (upstreamRes) => {
      const mergedHeaders = { ...upstreamRes.headers, ...BASE_SECURITY_HEADERS };
      if (typeof mergedHeaders.location === 'string') {
        const escapedHost = BACKEND_HOST.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        mergedHeaders.location =
          mergedHeaders.location.replace(
            new RegExp(`^https?://(?:${escapedHost}|localhost|127\\.0\\.0\\.1):${BACKEND_PORT}(?=/|$)`, 'i'),
            ''
          ) || '/';
      }
      res.writeHead(upstreamRes.statusCode || 502, mergedHeaders);
      upstreamRes.pipe(res);
    }
  );
  upstreamReq.setTimeout(25000, () => {
    upstreamReq.destroy(new Error('Upstream timeout'));
  });
  let streamedBytes = 0;
  req.on('data', (chunk) => {
    streamedBytes += chunk.length;
    if (streamedBytes > maxBodyBytes) {
      req.destroy();
      upstreamReq.destroy();
      if (!res.headersSent) {
        sendPlainError(res, 413, 'Payload Too Large');
      }
    }
  });
  res.on('finish', releaseSlot);
  res.on('close', () => {
    releaseSlot();
    if (!upstreamReq.destroyed) upstreamReq.destroy();
  });
  upstreamReq.on('error', () => {
    releaseSlot();
    if (!res.headersSent) {
      res.writeHead(502, { ...BASE_SECURITY_HEADERS, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'API Gateway unavailable' }));
    }
  });
  req.pipe(upstreamReq);
}

const server = http.createServer((req, res) => {
  const rawUrl = req.url || '/';
  const headerInspect = `${req.headers['user-agent'] || ''} ${req.headers.referer || ''}`;
  if (
    rawUrl.length > 2048 ||
    rawUrl.includes('\0') ||
    rawUrl.includes('%00') ||
    SUSPICIOUS_QUERY_OR_HEADER.test(rawUrl) ||
    SUSPICIOUS_QUERY_OR_HEADER.test(headerInspect)
  ) {
    sendPlainError(res, 403, 'Blocked unsafe request pattern');
    return;
  }

  const method = (req.method || 'GET').toUpperCase();
  if (!ALLOWED_METHODS.has(method)) {
    sendPlainError(res, 405, 'Method Not Allowed');
    return;
  }

  const reqPath = rawUrl.split('?')[0];
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(reqPath);
  } catch {
    sendPlainError(res, 400, 'Bad Request');
    return;
  }

  if (
    decodedPath.includes('..') ||
    decodedPath.includes('\\') ||
    BLOCKED_PROBE_REGEX.test(decodedPath) ||
    /^\/api\/(?:content|inquiries)\/admin(?:\/|$)/i.test(decodedPath) ||
    (decodedPath.startsWith('/api/content/') && method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS')
  ) {
    sendPlainError(res, 403, 'Forbidden');
    return;
  }

  const clientIp = getClientIp(req);
  if (method === 'POST' && reqPath.startsWith('/jsp/forgot-password')) {
    if (!checkRateLimit(`otp:${clientIp}`, 5)) {
      res.writeHead(429, { ...BASE_SECURITY_HEADERS, 'Retry-After': '60' });
      res.end('Too many password reset attempts. Please retry in a minute.');
      return;
    }
  } else if (method === 'POST' && reqPath === '/jsp/login') {
    if (!checkRateLimit(`auth:${clientIp}`, 15)) {
      res.writeHead(429, { ...BASE_SECURITY_HEADERS, 'Retry-After': '60' });
      res.end('Too many authentication attempts. Please retry in a minute.');
      return;
    }
  } else if (method === 'POST' && reqPath.startsWith('/api/cookies/')) {
    if (!checkRateLimit(`cookie:${clientIp}`, 20)) {
      res.writeHead(429, { ...BASE_SECURITY_HEADERS, 'Retry-After': '60', 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Too many requests. Please wait a minute.' }));
      return;
    }
  } else if (method === 'GET' && reqPath.startsWith('/api/inquiries/refund-requests/')) {
    if (!checkRateLimit(`refund:${clientIp}`, 30)) {
      res.writeHead(429, { ...BASE_SECURITY_HEADERS, 'Retry-After': '60', 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Too many status lookup requests. Please wait a minute.' }));
      return;
    }
  } else if (method === 'POST' && reqPath.startsWith('/api/inquiries/')) {
    if (!checkRateLimit(`form:${clientIp}`, 25)) {
      res.writeHead(429, { ...BASE_SECURITY_HEADERS, 'Retry-After': '60', 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Too many submissions. Please wait a minute before trying again.' }));
      return;
    }
  } else if (!checkRateLimit(`edge:${clientIp}`, 1500)) {
    res.writeHead(429, { ...BASE_SECURITY_HEADERS, 'Retry-After': '60' });
    res.end('Rate limit exceeded');
    return;
  }

  if (
    reqPath.startsWith('/api/') ||
    reqPath === '/api' ||
    reqPath.startsWith('/jsp/') ||
    reqPath === '/jsp' ||
    reqPath === '/sitemap.xml' ||
    reqPath === '/robots.txt'
  ) {
    proxyToGateway(req, res, reqPath);
    return;
  }

  const rel = decodedPath.replace(/^\/+/, '');
  if (rel === '' || !path.extname(rel)) {
    const cached = ramCache.get(rel);
    if (cached) {
      sendEntry(req, res, cached);
      return;
    }
    sendEntry(req, res, indexEntry);
    return;
  }

  const cached = ramCache.get(rel);
  if (cached) {
    sendEntry(req, res, cached);
    return;
  }

  const resolved = path.resolve(distDir, rel);
  if (resolved !== distDir && !resolved.startsWith(distDir + path.sep)) {
    sendPlainError(res, 403, 'Forbidden');
    return;
  }
  streamDiskFile(req, res, resolved);
});

server.requestTimeout = 30000;
server.keepAliveTimeout = 15000;
server.headersTimeout = 20000;
server.maxHeadersCount = 64;
server.maxRequestsPerSocket = 1000;

server.listen(PORT, '0.0.0.0', 4096, () => {
  console.log(`Senchola hardened static server listening on http://localhost:${PORT} (RAM-cached ${ramCache.size} assets, backlog=4096)`);
});
