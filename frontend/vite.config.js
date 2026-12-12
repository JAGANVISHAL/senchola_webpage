import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const rawBase = process.env.VITE_BASE_PATH || '/';
const BASE_PATH = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

function sencholaSubpathPagesPlugin(basePath) {
  if (basePath === '/') {
    return null;
  }
  return {
    name: 'senchola-subpath-pages',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(/(href|src)=(["'])\/media\//g, `$1=$2${basePath}media/`);
    },
    generateBundle(_options, bundle) {
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'chunk') {
          item.code = item.code.replace(/(["'`])\/media\//g, `$1${basePath}media/`);
        } else if (item.type === 'asset' && fileName.endsWith('.css') && typeof item.source === 'string') {
          item.source = item.source.replace(/url\(\s*(['"]?)\/media\//g, `url($1${basePath}media/`);
        }
      }
    },
    writeBundle(outputOptions) {
      const outDir = outputOptions.dir || path.resolve(process.cwd(), 'dist');
      const indexHtml = path.join(outDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        fs.copyFileSync(indexHtml, path.join(outDir, '404.html'));
      }
      fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
    },
  };
}

const API_PROXY = {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    secure: false,
    xfwd: true,
  },
  '/sitemap.xml': {
    target: 'http://localhost:8080',
    changeOrigin: true,
  },
  '/robots.txt': {
    target: 'http://localhost:8080',
    changeOrigin: true,
  },
  '/jsp': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    xfwd: true,
    configure: (proxy) => {
      proxy.on('proxyRes', (proxyRes) => {
        const loc = proxyRes.headers.location;
        if (typeof loc === 'string') {
          proxyRes.headers.location =
            loc.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1):8080(?=\/|$)/i, '') || '/';
        }
      });
    },
  },
};

export default defineConfig({
  base: BASE_PATH,
  plugins: [react(), sencholaSubpathPagesPlugin(BASE_PATH)].filter(Boolean),
  server: {
    port: 5173,
    proxy: API_PROXY,
  },
  preview: {
    port: 4173,
    strictPort: true,
    proxy: API_PROXY,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules') &&
            (/[\\/]react[\\/]/.test(id) ||
              /[\\/]react-dom[\\/]/.test(id) ||
              id.includes('react-router'))
          ) {
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
});
