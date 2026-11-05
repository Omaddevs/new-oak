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
  serverExternalPackages: ['better-sqlite3', 'msedge-tts'],
  // backend/ — alohida loyiha; yuqoridagi package-lock.json ildiz deb olinmasin
  turbopack: { root },
  outputFileTracingRoot: root,
  async headers() {
    return [
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ];
  },
  async redirects() {
    return [{ source: '/', destination: '/admin', permanent: false }];
  },
};
