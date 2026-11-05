// Route handler yordamchilari: xatolar, ruxsat, so'rov cheklovi, maydon tekshiruvlari.
import { NextResponse } from 'next/server';
import { getCurrentUser } from './auth';
import { can } from './roles';

export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const fail = (status, message, fields) => { throw new HttpError(status, message, fields); };

/** Xatolarni JSON'ga o'giradi; oddiy obyekt qaytarilsa — 200 JSON */
export function route(handler) {
  return async (req, ctx) => {
    try {
      const out = await handler(req, ctx);
      return out instanceof Response ? out : NextResponse.json(out ?? { ok: true });
    } catch (err) {
      if (err instanceof HttpError) {
        return NextResponse.json({ ok: false, error: err.message, fields: err.fields }, { status: err.status });
      }
      console.error('[api]', req.method, new URL(req.url).pathname, err);
      return NextResponse.json({ ok: false, error: 'Serverda xatolik yuz berdi' }, { status: 500 });
    }
  };
}

/** Begona saytdan yuborilgan so'rovlarni to'sadi (CSRF) */
export function assertSameOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return; // brauzer emas: cookie avtomatik yuborilmaydi
  let host;
  try { host = new URL(origin).host; } catch { fail(403, 'Ruxsat etilmagan manba'); }
  const allowed = [req.headers.get('host'), req.headers.get('x-forwarded-host')].filter(Boolean);
  if (!allowed.includes(host)) fail(403, 'Ruxsat etilmagan manba');
}

/** Admin API: sessiya + ruxsat + CSRF. Handler'ga { req, user, params } beriladi */
export function adminRoute(perm, handler) {
  return route(async (req, ctx) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') assertSameOrigin(req);
    const user = await getCurrentUser();
    if (!user) fail(401, 'Tizimga kiring');
    if (perm && !can(user, perm)) fail(403, 'Bu amal uchun ruxsatingiz yo‘q');
    const params = ctx?.params ? await ctx.params : {};
    return handler({ req, user, params });
  });
}

export async function readJson(req, maxBytes = 2 * 1024 * 1024) {
  if (!String(req.headers.get('content-type')).startsWith('application/json')) fail(415, 'JSON kutilgan');
  const raw = await req.text();
  if (Buffer.byteLength(raw) > maxBytes) fail(413, 'Ma’lumot hajmi juda katta');
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    fail(400, 'Noto‘g‘ri JSON');
  }
  if (!data || typeof data !== 'object') fail(400, 'Noto‘g‘ri ma’lumot');
  return data;
}

/* ---------- So'rovlar cheklovi (xotirada, bitta jarayon uchun) ---------- */
const buckets = (globalThis.__oakLimits ??= new Map());

export function clientKey(req) {
  // Proksi ortida: proksi qo'shgan oxirgi manzil
  return String(req.headers.get('x-forwarded-for') ?? '').split(',').pop().trim() || 'local';
}

/** Oynadagi urinishlar soni limitdan oshsa true; `peek` — hisoblamasdan tekshiradi */
export function limited(key, max, windowMs, { peek = false } = {}) {
  const now = Date.now();
  for (const [k, v] of buckets) if (now - v.at > v.windowMs) buckets.delete(k);
  const hit = buckets.get(key) ?? { at: now, n: 0, windowMs };
  if (peek) return hit.n >= max;
  hit.n += 1;
  buckets.set(key, hit);
  return hit.n > max;
}

export const clearLimit = (key) => buckets.delete(key);

/* ---------- Maydon tekshiruvlari ---------- */
export const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const isIsoDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v ?? '') && !Number.isNaN(Date.parse(v));

/** Havola faqat http(s), mailto, tel yoki sayt ichidagi yo'l bo'lishi mumkin */
export const isSafeUrl = (v) => !v || /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(String(v).trim());

export function safeUrlOrFail(v, label = 'Havola') {
  const u = str(v, 1000);
  if (!isSafeUrl(u)) fail(400, `${label} noto‘g‘ri: http(s):// yoki / bilan boshlanishi kerak`);
  return u;
}

const URL_KEYS = /^(href|src|url|file|leadHref|poster|image|img|photo|cover|logo|phoneHref|trustPhoneHref|contactUrl|mapEmbed|site|more|allHref|source)$/;

/** Ixtiyoriy JSON ichidagi havolalarni tekshiradi (javascript: va h.k. saytga tushmasin) */
export function assertSafeUrls(value, trail = '') {
  if (Array.isArray(value)) {
    value.forEach((v, i) => assertSafeUrls(v, `${trail}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      const looksLikeUrl = typeof v === 'string' && /^\s*[a-z][a-z0-9+.-]*:/i.test(v);
      if (URL_KEYS.test(k) && looksLikeUrl && !isSafeUrl(v)) {
        fail(400, `Xavfsiz bo‘lmagan havola: ${trail ? `${trail}.` : ''}${k}`);
      }
      assertSafeUrls(v, trail ? `${trail}.${k}` : k);
    }
  }
}

export function pageParams(req, defaultSize = 20) {
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, Number.parseInt(sp.get('page'), 10) || 1);
  const size = Math.min(100, Math.max(1, Number.parseInt(sp.get('size'), 10) || defaultSize));
  return { sp, page, size, offset: (page - 1) * size };
}

/** LIKE uchun: %, _ belgilarini ekranlash (so'rovda ESCAPE '\' bilan) */
export const likeTerm = (q) => `%${q.replace(/[\\%_]/g, '\\$&')}%`;
