// Admin panel himoyasi: IP cheklovi (ADMIN_ALLOWED_IPS) va har so'rov uchun yangi nonce bilan CSP.
import { NextResponse } from 'next/server';
import { clientIp } from './lib/request-info';

const allowedIps = () => (process.env.ADMIN_ALLOWED_IPS ?? '').split(',').map((s) => s.trim()).filter(Boolean);

export function proxy(req) {
  const allowed = allowedIps();
  if (allowed.length && !allowed.includes(clientIp(req.headers))) return new NextResponse('Not found', { status: 404 });

  // API javobi HTML emas; `next dev` esa eval va HMR uchun CSP'siz ishlaydi
  if (req.nextUrl.pathname.startsWith('/api/') || process.env.NODE_ENV !== 'production') return NextResponse.next();

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'", // React style atributlari
    "img-src 'self' data: blob: https:", // Sayt rasmlari va oak.uz nusxalari
    "font-src 'self'",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

  // Next.js nonce'ni so'rovdagi CSP sarlavhasidan o'qib, o'z skriptlariga qo'yadi
  const headers = new Headers(req.headers);
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set('Content-Security-Policy', csp);
  return res;
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
