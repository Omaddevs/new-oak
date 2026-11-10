// Production server: `npm run build` dan keyin `npm start` — dist/ ni tarqatadi,
// API, yuklangan fayllar va admin panelni Next.js backend'ga (BACKEND_URL) uzatadi.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

// Ildizdagi .env fayllari, Vite build bilan bir xil tartibda (VITE_GA_ID, BACKEND_URL, HOST, PORT...).
// Jarayon muhitidagi qiymat ustun turadi
for (const name of ['.env.production.local', '.env.local', '.env.production', '.env']) {
  const file = path.join(ROOT, name);
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || undefined; // Oldida nginx bo'lsa: HOST=127.0.0.1
const BACKEND = new URL(process.env.BACKEND_URL || 'http://127.0.0.1:4000');
const BACKEND_PATH = /^\/(api|uploads|admin|_next|site-assets|oak-fayl)(\/|$)/;
const MAX_BODY = 60 * 1024 * 1024; // Eng katta ruxsat: 50 MB fayl + forma
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
// Backend'ga o'tmaydigan sarlavhalar: ulanishga tegishlilari va Next.js ichki sarlavhalari
const DROP_REQUEST = ['connection', 'keep-alive', 'proxy-authorization', 'proxy-connection', 'te', 'trailer', 'transfer-encoding', 'upgrade', 'x-middleware-subrequest', 'x-nonce'];

/* ---------- Sayt sahifalari uchun xavfsizlik sarlavhalari ---------- */
const GA = Boolean(process.env.VITE_GA_ID); // Tahlil faqat yoqilganda ruxsat etiladi
const FRAME_HOSTS = [
  'https://www.youtube-nocookie.com', // Mediateka
  'https://www.google.com', // Bog'lanish sahifasidagi xarita
  'https://journal-statistics-oak.vercel.app', // Material ichidagi jadval
  ...(process.env.CSP_FRAME_HOSTS ?? '').split(',').map((s) => s.trim()).filter(Boolean),
];
const csp = (isHttps) => [
  "default-src 'self'",
  `script-src 'self'${GA ? ' https://www.googletagmanager.com' : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob: https:", // Hamkorlar rasmlari, YouTube muqovalari
  "media-src 'self' data: blob:",
  `connect-src 'self'${GA ? ' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com' : ''}`,
  `frame-src 'self' ${FRAME_HOSTS.join(' ')}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isHttps ? ['upgrade-insecure-requests'] : []),
].join('; ');

const isHttps = (req) => req.headers['x-forwarded-proto'] === 'https';

const staticHeaders = (req) => ({
  'Content-Security-Policy': csp(isHttps(req)),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  // Eski oak.uz siyosati bilan bir xil: includeSubDomains brauzerlarda allaqachon amalda
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
});

const reject = (req, res, status, extra = {}) => {
  res.writeHead(status, { ...staticHeaders(req), 'Content-Type': 'text/plain; charset=utf-8', ...extra });
  res.end(http.STATUS_CODES[status]);
};

/* ---------- Backend'ga uzatish ---------- */
function proxy(req, res) {
  if (Number(req.headers['content-length']) > MAX_BODY) return reject(req, res, 413);
  const headers = { ...req.headers };
  for (const name of DROP_REQUEST) delete headers[name];
  const upstream = http.request({
    hostname: BACKEND.hostname,
    port: BACKEND.port,
    path: req.url,
    method: req.method,
    headers: {
      ...headers,
      'x-forwarded-for': [req.headers['x-forwarded-for'], req.socket.remoteAddress].filter(Boolean).join(', '),
      'x-forwarded-host': req.headers.host,
      'x-forwarded-proto': req.headers['x-forwarded-proto'] || 'http',
    },
  }, (r) => {
    res.writeHead(r.statusCode, r.headers);
    r.pipe(res);
  });
  upstream.on('error', (err) => {
    console.error('Backend bilan boğlanib bölmadi:', err.message);
    // Javob boshlangan bo'lsa unga JSON qo'shib bo'lmaydi: ulanish uziladi
    if (res.headersSent) return res.destroy();
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: 'Server vaqtinça işlamayapti' }));
  });
  // Mijoz uzilsa backend so'rovi ham to'xtasin
  res.on('close', () => upstream.destroy());
  req.pipe(upstream);
}

/* ---------- Eski sayt manzillari: tashqi havolalar va qidiruv tizimlari yangi sahifaga o'tadi ---------- */
const OLD_LISTS = {
  5: '/yangiliklar?tur=elon', 6: '/yangiliklar', 8: '/himoya-elonlari', 9: '/rayosat-majlislari', 14: '/tahliliy-materiallar',
  16: '/hisobotlar', 18: '/matbuot', 19: '/korrupsiyaga-qarshi-tadbirlar', 23: '/ilmiy-nashrlar-royxati',
  27: '/oav-oliy-oquv-yurtidan-keyingi-talim-haqida', 30: '/yoshlar-siyosati-tadbirlar',
  31: '/himoya-elonlari-mustaqil-ilmiy-kengash', 32: '/gender-tenglik-tadbirlar', 33: '/korrupsiya-hisobotlari',
};
const OLD_PAGES = { '/contact': '/boglanish', '/map': '/sayt-xaritasi', '/corruption': '/korrupsiyaga-qarshi-murojaat', '/media/video': '/mediateka/video', '/media/audio': '/mediateka/audio', '/media/img': '/mediateka/foto' };

/** Eski manzil → yangisi; eski manzil bo'lmasa null */
export function legacyTarget(pathname, search = '') {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (OLD_PAGES[clean]) return OLD_PAGES[clean];
  if (/^\/setlocale\//.test(clean)) return '/';
  if (/^\/(userfiles|images)\//.test(pathname)) return `/oak-fayl${pathname}`;
  const page = clean.match(/^\/pages\/(\d{1,7})$/);
  if (page) return `/material/${page[1]}`;
  const open = clean.match(/^\/open-data-(degree|rank|nostrification)\/([1-4])$/);
  if (open) return `/ochiq-malumotlar/${open[1]}/${open[2]}`;
  const list = clean.match(/^\/page\/(\d{1,4})$/);
  if (list) {
    const base = OLD_LISTS[list[1]] ?? `/hujjatlar-arxivi/${list[1]}`;
    const n = new URLSearchParams(search).get('page');
    return /^\d{1,5}$/.test(n ?? '') && Number(n) > 1 ? `${base}${base.includes('?') ? '&' : '?'}sahifa=${n}` : base;
  }
  return null;
}

/* ---------- dist/ fayllari ---------- */
function isFile(file) {
  try {
    return fs.statSync(file).isFile();
  } catch {
    return false; // Yo'q, buzilgan nom (nol bayt) yoki ruxsat yo'q
  }
}

function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return reject(req, res, 405, { Allow: 'GET, HEAD' });
  const { pathname } = new URL(req.url, 'http://localhost');
  const decoded = decodeURIComponent(pathname);
  const file = path.join(DIST, decoded);
  if (file !== DIST && !file.startsWith(DIST + path.sep)) return reject(req, res, 403);
  // .htaccess, _redirects: statik hosting sozlamalari tashqariga berilmaydi
  if (decoded.split(/[/\\]/).some((part) => part.startsWith('.') || part === '_redirects')) return reject(req, res, 404);

  let target = file;
  if (!isFile(file)) {
    // Kengaytmali manzil — yo'qolgan fayl (eski /assets/*.js o'rniga HTML qaytsa sahifa oppoq qoladi).
    // Qolgani — SPA: react-router o'zi hal qiladi
    if (path.extname(decoded)) return reject(req, res, 404);
    target = path.join(DIST, 'index.html');
  }
  res.writeHead(200, {
    ...staticHeaders(req),
    'Content-Type': TYPES[path.extname(target).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': target.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(target).on('error', () => res.destroy()).pipe(res);
}

const server = http.createServer((req, res) => {
  try {
    const [pathname, query = ''] = (req.url ?? '/').split('?');
    if (BACKEND_PATH.test(pathname)) return proxy(req, res);
    const moved = req.method === 'GET' || req.method === 'HEAD' ? legacyTarget(pathname, query) : null;
    if (moved) {
      res.writeHead(301, { ...staticHeaders(req), Location: moved, 'Cache-Control': 'public, max-age=86400' });
      return res.end();
    }
    return serveStatic(req, res);
  } catch {
    // Buzilgan manzil ("//", "/%E0"): server yiqilmasin
    if (res.headersSent) return res.destroy();
    return reject(req, res, 400);
  }
});

server.listen(PORT, HOST, () => console.log(`OAK: http://${HOST ?? 'localhost'}:${PORT} (backend: ${BACKEND.origin})`));
