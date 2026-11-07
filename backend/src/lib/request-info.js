// So'rov haqidagi ishonchli ma'lumot. Hech narsaga bog'liq emas: proxy.js ham ishlatadi.

/**
 * Mijoz IP manzili. X-Forwarded-For ning chap qismini mijoz o'zi yozishi mumkin, shuning uchun o'ngdan
 * TRUSTED_PROXIES-chi yozuv olinadi: 1 — faqat server/index.js, 2 — nginx + server/index.js.
 */
export function clientIp(headers) {
  const hops = Math.max(1, Number.parseInt(process.env.TRUSTED_PROXIES, 10) || 1);
  const list = String(headers.get('x-forwarded-for') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return (list[Math.max(0, list.length - hops)] ?? '').replace(/^::ffff:/, '') || 'local';
}

/** Cookie Secure bo'lsinmi. Production'da doim (HTTP sarlavhasiga ishonilmaydi); INSECURE_COOKIES=1 — faqat HTTP sinov serveri uchun */
export function secureCookie(req) {
  if (process.env.NODE_ENV === 'production') return process.env.INSECURE_COOKIES !== '1';
  return (req.headers.get('x-forwarded-proto') ?? new URL(req.url).protocol.replace(':', '')) === 'https';
}
