// Route handler yordamchilari: xatolar, ruxsat, so'rov cheklovi, maydon tekshiruvlari.
import { NextResponse } from 'next/server';
import { getCurrentUser } from './auth';
import { getDb } from './db';
import { clientIp } from './request-info';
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

const siteHost = () => {
  try { return new URL(process.env.SITE_URL ?? '').host; } catch { return null; }
};

/** Begona saytdan yuborilgan so'rovlarni to'sadi (CSRF) */
export function assertSameOrigin(req) {
  if (req.headers.get('sec-fetch-site') === 'cross-site') fail(403, 'Ruxsat etilmagan manba');
  const origin = req.headers.get('origin');
  if (!origin) return; // brauzer emas: cookie avtomatik yuborilmaydi
  let host;
  try { host = new URL(origin).host; } catch { fail(403, 'Ruxsat etilmagan manba'); }
  // SITE_URL: sayt boshqa domenda (masalan Vercel) turib so'rovni shu backend'ga uzatganda
  const allowed = [req.headers.get('host'), req.headers.get('x-forwarded-host'), siteHost()].filter(Boolean);
  if (!allowed.includes(host)) fail(403, 'Ruxsat etilmagan manba');
}

/** Admin API: sessiya + ruxsat + CSRF. Handler'ga { req, user, params } beriladi. Parol yoki 2FA sozlanmaguncha faqat duringSetup route ishlaydi */
export function adminRoute(perm, handler, { duringSetup = false } = {}) {
  return route(async (req, ctx) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') assertSameOrigin(req);
    const user = await getCurrentUser();
    if (!user) fail(401, 'Tizimga kiring');
    if (user.mustChangePassword && !duringSetup) fail(403, 'Avval parolni almaştiring');
    if (user.mustSetupTwoFactor && !duringSetup) fail(403, 'Avval ikki bosqiçli tasdiqni yoqing');
    if (perm && !can(user, perm)) fail(403, 'Bu amal uçun ruxsatingiz yöq');
    const params = ctx?.params ? await ctx.params : {};
    return handler({ req, user, params });
  });
}

/** Tanani limitgacha o'qiydi: katta so'rov avval xotiraga to'liq yuklanib, keyin rad etilmasin */
async function readLimited(req, maxBytes) {
  const tooLarge = () => fail(413, 'Ma’lumot hajmi juda katta');
  if (Number(req.headers.get('content-length')) > maxBytes) tooLarge();
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString('utf8');
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel().catch(() => {});
      tooLarge();
    }
    chunks.push(value);
  }
}

export async function readJson(req, maxBytes = 2 * 1024 * 1024) {
  if (!String(req.headers.get('content-type')).startsWith('application/json')) fail(415, 'JSON kutilgan');
  const raw = await readLimited(req, maxBytes);
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    fail(400, 'Notöğri JSON');
  }
  if (!data || typeof data !== 'object') fail(400, 'Notöğri ma’lumot');
  return data;
}

/* ---------- So'rovlar cheklovi. Ochiq o'qish va ko'rishlar: xotirada, bitta jarayon uchun ---------- */
const buckets = (globalThis.__oakLimits ??= new Map());
const sweepState = (globalThis.__oakLimitsSweep ??= { at: 0 });
const MAX_BUCKETS = 200000;

export const clientKey = (req) => clientIp(req.headers);

/** Eskirgan yozuvlarni tozalaydi: daqiqada bir marta, xotira to'lganda darhol eng eskilarini ham */
function sweep(now) {
  if (now - sweepState.at < 60000 && buckets.size < MAX_BUCKETS) return;
  sweepState.at = now;
  for (const [k, v] of buckets) if (now - v.at > v.windowMs) buckets.delete(k);
  for (const k of buckets.keys()) {
    if (buckets.size < MAX_BUCKETS) break;
    buckets.delete(k);
  }
}

/** Urinishni hisoblaydi; oynadagi soni limitdan oshsa true */
export function limited(key, max, windowMs) {
  const now = Date.now();
  sweep(now);
  let hit = buckets.get(key);
  if (!hit || now - hit.at > hit.windowMs) hit = { at: now, n: 0, windowMs };
  hit.n += 1;
  buckets.set(key, hit);
  return hit.n > max;
}

/* Kirish, parol va formalar uchun: bazada, shuning uchun qayta ishga tushganda nollanmaydi va jarayonlar orasida umumiy */
const durableSweep = (globalThis.__oakDurableSweep ??= { at: 0 });

/** Urinishni bazada hisoblaydi; oynadagi soni limitdan oshsa true */
export function durableLimited(key, max, windowMs) {
  const db = getDb();
  const now = Date.now();
  if (now - durableSweep.at > 60000) {
    durableSweep.at = now;
    db.prepare('DELETE FROM rate_limits WHERE expires_at <= ?').run(now);
  }
  const { n } = db.prepare(`
    INSERT INTO rate_limits (key, n, expires_at) VALUES (@key, 1, @expires)
    ON CONFLICT (key) DO UPDATE SET
      n = CASE WHEN expires_at <= @now THEN 1 ELSE n + 1 END,
      expires_at = CASE WHEN expires_at <= @now THEN excluded.expires_at ELSE expires_at END
    RETURNING n
  `).get({ key, expires: now + windowMs, now });
  return n > max;
}

export const clearDurableLimit = (key) => { getDb().prepare('DELETE FROM rate_limits WHERE key = ?').run(key); };

/** Muvaffaqiyatli urinishni qaytaradi: hujumchining xato urinishlari hisobda qoladi */
export const refundDurableLimit = (key) => { getDb().prepare('UPDATE rate_limits SET n = MAX(n - 1, 0) WHERE key = ?').run(key); };

/** Ochiq o'qish route'lari uchun: bir IP'dan daqiqasiga `max` so'rov. Oshsa — 429 javobi, aks holda null */
export function readLimit(req, name, max = 300) {
  if (!limited(`read:${name}:${clientKey(req)}`, max, 60000)) return null;
  return NextResponse.json({ error: 'Juda köp sörov. Birozdan keyin qayta urinib köring.' }, { status: 429, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } });
}

/* ---------- Maydon tekshiruvlari ---------- */
export const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const isIsoDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v ?? '') && !Number.isNaN(Date.parse(v));

// Brauzer manzildagi tab va yangi qatorni olib tashlaydi, boshidagi boshqaruv belgilarini e'tiborsiz qoldiradi:
// "java\tscript:" ham ishlaydi. Shu sababli tekshiruv tozalangan matnda bajariladi
// Satrdan quriladi: satr ajratgich belgilari regex literalida sintaksis xatosi beradi
const URL_NOISE = new RegExp('[\\u0000-\\u0020\\u007f-\\u009f\\u00ad\\u200b-\\u200f\\u2028\\u2029\\ufeff]', 'g');
const urlForCheck = (v) => String(v ?? '').replace(URL_NOISE, '');

/** Havola faqat http(s), mailto, tel yoki sayt ichidagi yo'l bo'lishi mumkin. "/\evil.com" brauzerda "//evil.com" bo'ladi */
export const isSafeUrl = (v) => {
  const u = urlForCheck(v);
  return !u || /^(https?:\/\/|mailto:|tel:|\/(?![/\\])|#)/i.test(u);
};

export function safeUrlOrFail(v, label = 'Havola') {
  const u = str(v, 1000);
  if (!isSafeUrl(u)) fail(400, `${label} notöğri: http(s):// yoki / bilan boşlanişi kerak`);
  return u;
}

const URL_KEYS = /^(href|src|url|file|leadHref|poster|image|img|photo|cover|logo|phoneHref|trustPhoneHref|contactUrl|mapEmbed|site|more|allHref|source|link|to|audio|video|embed)$/;
const SCRIPT_URL = /^(javascript|vbscript):|^data:text\/html/i;

/** Ixtiyoriy JSON ichidagi havolalarni tekshiradi (javascript: va h.k. saytga tushmasin) */
export function assertSafeUrls(value, trail = '') {
  if (Array.isArray(value)) {
    value.forEach((v, i) => assertSafeUrls(v, `${trail}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'string') {
        const u = urlForCheck(v);
        const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(u);
        // Skript havolasi maydon nomidan qat'i nazar qabul qilinmaydi
        if (SCRIPT_URL.test(u) || (URL_KEYS.test(k) && hasScheme && !isSafeUrl(v))) {
          fail(400, `Xavfsiz bölmagan havola: ${trail ? `${trail}.` : ''}${k}`);
        }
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
