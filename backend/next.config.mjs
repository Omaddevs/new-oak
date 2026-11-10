import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

// `next dev`: sayt shu kompyuterning IP manzili orqali ochilganda ham panel ishlashi uchun (faqat dev rejimiga ta'sir qiladi)
const localAddresses = Object.values(os.networkInterfaces())
  .flat()
  .filter((n) => n && n.family === 'IPv4' && !n.internal)
  .map((n) => n.address);

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  devIndicators: false,
  allowedDevOrigins: localAddresses,
  // Native modul va websocket kutubxonasi bundle qilinmaydi
  serverExternalPackages: ['better-sqlite3', 'msedge-tts', 'nodemailer'],
  // backend/ — alohida loyiha; yuqoridagi package-lock.json ildiz deb olinmasin
  turbopack: { root },
  outputFileTracingRoot: root,
  // Baza va yuklangan fayllar build'ga aralashmasin: katta, maxfiy, ishlab turgan server qulflagan bo'lishi ham mumkin
  outputFileTracingExcludes: { '*': ['storage/**', 'seed-data/**'] },
  async headers() {
    return [
      {
        // /oak-fayl dagi PDF'lar sayt sahifasi ichida ochiladi, shuning uchun SAMEORIGIN.
        // HSTS eski oak.uz siyosati bilan bir xil: includeSubDomains brauzerlarda allaqachon amalda
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'Cache-Control', value: 'no-store' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // Murojaatchilarning shaxsiy ma'lumotlari brauzer yoki proksi keshida qolmasin
        source: '/api/admin/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
  async redirects() {
    return [{ source: '/', destination: '/admin', permanent: false }];
  },
};
