import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// API, yuklangan fayllar va admin panel — Next.js backend'da (backend/). Sayt va panel bitta manzilda ishlaydi.
const BACKEND_PATHS = ['/api', '/uploads', '/admin', '/_next', '/site-assets', '/oak-fayl'];

export default defineConfig(({ mode }) => {
  const target = loadEnv(mode, process.cwd(), '').BACKEND_URL || 'http://localhost:4000';
  // /_next: `next dev` klienti WebSocket (HMR) ulanmasa sahifani ishga tushirmaydi
  const proxy = Object.fromEntries(BACKEND_PATHS.map((p) => [p, { target, xfwd: true, ws: p === '/_next' }]));
  return {
    plugins: [react()],
    // target: main.jsx da top-level await. Inline yo'q: CSP data: shriftni to'sadi, ў қ ғ ҳ harflari yo'qolardi
    build: { target: 'es2022', assetsInlineLimit: 0 },
    server: { proxy },
    preview: { proxy },
  };
});
