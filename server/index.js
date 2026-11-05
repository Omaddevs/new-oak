// Production server: `npm run build` dan keyin `npm start` — dist/ ni tarqatadi,
// API, yuklangan fayllar va admin panelni Next.js backend'ga (BACKEND_URL) uzatadi.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const PORT = Number(process.env.PORT) || 3000;
const BACKEND = new URL(process.env.BACKEND_URL || 'http://127.0.0.1:4000');
const BACKEND_PATH = /^\/(api|uploads|admin|_next|site-assets|oak-fayl)(\/|$)/;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.mp4': 'video/mp4',
};

function proxy(req, res) {
  const forwardedFor = [req.headers['x-forwarded-for'], req.socket.remoteAddress].filter(Boolean).join(', ');
  const upstream = http.request({
    hostname: BACKEND.hostname,
    port: BACKEND.port,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      'x-forwarded-for': forwardedFor,
      'x-forwarded-host': req.headers.host,
      'x-forwarded-proto': req.headers['x-forwarded-proto'] || 'http',
    },
  }, (r) => {
    res.writeHead(r.statusCode, r.headers);
    r.pipe(res);
  });
  upstream.on('error', (err) => {
    console.error('Backend bilan bog‘lanib bo‘lmadi:', err.message);
    if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: 'Server vaqtincha ishlamayapti' }));
  });
  req.pipe(upstream);
}

function serveStatic(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost');
  let file;
  try {
    file = path.join(DIST, decodeURIComponent(pathname));
  } catch {
    file = ''; // buzilgan URL (masalan, "%E0")
  }
  if (file !== DIST && !file.startsWith(DIST + path.sep)) {
    res.statusCode = 403;
    return res.end();
  }
  // SPA: fayl topilmasa — index.html (react-router o'zi hal qiladi)
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
  const ext = path.extname(file);
  res.writeHead(200, {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Cache-Control': file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  fs.createReadStream(file).pipe(res);
}

http
  .createServer((req, res) => {
    const pathname = (req.url ?? '/').split('?')[0];
    return BACKEND_PATH.test(pathname) ? proxy(req, res) : serveStatic(req, res);
  })
  .listen(PORT, () => console.log(`OAK: http://localhost:${PORT} (backend: ${BACKEND.origin})`));
