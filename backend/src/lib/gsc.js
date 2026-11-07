// Google Search Console: sayt Google qidiruvida qaysi so'rovlarda ko'ringani, ko'rsatilishlar va bosishlar.
// Ulash: Google Cloud'da service account yarating, Search Console'da unga sayt uchun "To'liq bo'lmagan" (Restricted)
// ruxsat bering va .env.local ga yozing:
//   GSC_SITE_URL=sc-domain:oak.uz            (yoki https://oak.uz/)
//   GSC_CREDENTIALS=C:\yo'l\service-account.json   (yoki GSC_CLIENT_EMAIL + GSC_PRIVATE_KEY)
import crypto from 'node:crypto';
import fs from 'node:fs';
import { withSnapshot } from './oak-snapshots.js';

const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const TTL = 60 * 60 * 1000;
const TIMEOUT = 10000;
const DAY = 86400000;

function credentials() {
  const site = process.env.GSC_SITE_URL?.trim();
  if (!site) return null;
  let email = process.env.GSC_CLIENT_EMAIL?.trim();
  let key = process.env.GSC_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const file = process.env.GSC_CREDENTIALS?.trim();
  if (file) {
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    email = json.client_email;
    key = json.private_key;
  }
  return email && key ? { site, email, key } : null;
}

/** Sozlanganmi (kalit fayli o'qilmasa ham "sozlangan" — xato dashboardda ko'rinadi) */
export const gscConfigured = () => Boolean(process.env.GSC_SITE_URL?.trim() && (process.env.GSC_CREDENTIALS || process.env.GSC_CLIENT_EMAIL));

const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');

async function post(url, body, headers) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(url, { method: 'POST', body, headers, signal: ctrl.signal, cache: 'no-store' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error_description || data.error?.message || `Google ${res.status}`);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

const tokenCache = (globalThis.__oakGscToken ??= { value: '', until: 0 });

async function token({ email, key }) {
  if (tokenCache.value && Date.now() < tokenCache.until) return tokenCache.value;
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: email, scope: SCOPE, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const signature = crypto.sign('RSA-SHA256', Buffer.from(unsigned), key).toString('base64url');
  const data = await post('https://oauth2.googleapis.com/token', new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: `${unsigned}.${signature}`,
  }), { 'Content-Type': 'application/x-www-form-urlencoded' });
  tokenCache.value = data.access_token;
  tokenCache.until = Date.now() + (data.expires_in - 120) * 1000;
  return tokenCache.value;
}

async function query(cred, body) {
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(cred.site)}/searchAnalytics/query`;
  const data = await post(url, JSON.stringify(body), {
    Authorization: `Bearer ${await token(cred)}`,
    'Content-Type': 'application/json',
  });
  return data.rows ?? [];
}

const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const cache = (globalThis.__oakGscCache ??= { at: 0, data: null });

/**
 * So'nggi 28 kun (Google ma'lumoti 2–3 kun kechikadi) va undan oldingi 28 kun.
 * Natija: { site, range, daily: [{ date, clicks, impressions }], queries: [...], totals, previous }
 */
export async function loadSearchStats() {
  const cred = credentials();
  if (!cred) return null;
  if (cache.data && Date.now() - cache.at < TTL) return cache.data;
  const data = await withSnapshot('gsc:stats', async () => {
    const end = Date.now() - 2 * DAY;
    const start = end - 27 * DAY;
    const prevStart = start - 28 * DAY;
    const [daily, previous, queries, queryDays] = await Promise.all([
      query(cred, { startDate: iso(start), endDate: iso(end), dimensions: ['date'], rowLimit: 100 }),
      query(cred, { startDate: iso(prevStart), endDate: iso(start - DAY), rowLimit: 1 }),
      query(cred, { startDate: iso(start), endDate: iso(end), dimensions: ['query'], rowLimit: 10 }),
      query(cred, { startDate: iso(end - 13 * DAY), endDate: iso(end), dimensions: ['query', 'date'], rowLimit: 5000 }),
    ]);
    // Eng ko'p ko'rsatilgan 3 ta so'rovning so'nggi 14 kundagi ko'rsatilishlari
    const week = Array.from({ length: 14 }, (_, i) => iso(end - (13 - i) * DAY));
    const top = [...queries].sort((a, b) => b.impressions - a.impressions).slice(0, 3).map((r) => r.keys[0]);
    const topDaily = top.map((q) => ({
      query: q,
      impressions: queryDays.filter((r) => r.keys[0] === q).reduce((t, r) => t + r.impressions, 0),
      series: week.map((d) => queryDays.find((r) => r.keys[0] === q && r.keys[1] === d)?.impressions ?? 0),
    }));
    const sum = (rows, k) => rows.reduce((s, r) => s + (r[k] ?? 0), 0);
    return {
      site: cred.site,
      range: { start: iso(start), end: iso(end) },
      fetchedAt: new Date().toISOString(),
      daily: daily.map((r) => ({ date: r.keys[0], clicks: r.clicks, impressions: r.impressions })),
      queries: queries.map((r) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
      topDaily,
      totals: { clicks: sum(daily, 'clicks'), impressions: sum(daily, 'impressions') },
      previous: { clicks: previous[0]?.clicks ?? 0, impressions: previous[0]?.impressions ?? 0 },
    };
  });
  cache.at = Date.now();
  cache.data = data;
  return data;
}

const detailCache = (globalThis.__oakGscDetailCache ??= new Map());

const rowOf = (r) => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position });

/** Kunlik qatordan davr jami. Jami bosish va ko'rsatilish kartadagi hisob bilan bir xil yig'iladi */
function periodTotal(rows) {
  const clicks = rows.reduce((s, r) => s + r.clicks, 0);
  const impressions = rows.reduce((s, r) => s + r.impressions, 0);
  return {
    clicks,
    impressions,
    ctr: impressions ? clicks / impressions : 0,
    position: impressions ? rows.reduce((s, r) => s + r.position * r.impressions, 0) / impressions : 0,
  };
}

/**
 * Batafsil sahifa uchun: so'nggi `days` kun va undan oldingi shuncha kun.
 * Natija: { site, range, previousRange, daily, totals, previous, queries, pages, devices, countries }
 */
export async function loadSearchDetail(days) {
  const cred = credentials();
  if (!cred) return null;
  const hit = detailCache.get(days);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  const data = await withSnapshot(`gsc:detail:${days}`, async () => {
    const end = Date.now() - 2 * DAY;
    const start = end - (days - 1) * DAY;
    const prevEnd = start - DAY;
    const prevStart = prevEnd - (days - 1) * DAY;
    const range = { startDate: iso(start), endDate: iso(end) };
    const [dailyRows, queryRows, prevQueryRows, pages, devices, countries] = await Promise.all([
      query(cred, { startDate: iso(prevStart), endDate: iso(end), dimensions: ['date'], rowLimit: days * 2 + 10 }),
      query(cred, { ...range, dimensions: ['query'], rowLimit: 1000 }),
      query(cred, { startDate: iso(prevStart), endDate: iso(prevEnd), dimensions: ['query'], rowLimit: 1000 }),
      query(cred, { ...range, dimensions: ['page'], rowLimit: 500 }),
      query(cred, { ...range, dimensions: ['device'], rowLimit: 10 }),
      query(cred, { ...range, dimensions: ['country'], rowLimit: 50 }),
    ]);
    const daily = dailyRows.map((r) => ({ date: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position }));
    const before = new Map(prevQueryRows.map((r) => [r.keys[0], rowOf(r)]));
    return {
      site: cred.site,
      range: { start: iso(start), end: iso(end) },
      previousRange: { start: iso(prevStart), end: iso(prevEnd) },
      fetchedAt: new Date().toISOString(),
      daily: daily.filter((d) => d.date >= iso(start)),
      totals: periodTotal(daily.filter((d) => d.date >= iso(start))),
      previous: periodTotal(daily.filter((d) => d.date <= iso(prevEnd))),
      queries: queryRows.map((r) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position, prev: before.get(r.keys[0]) ?? null })),
      pages: pages.map(rowOf),
      devices: devices.map(rowOf),
      countries: countries.map(rowOf),
    };
  });
  detailCache.set(days, { at: Date.now(), data });
  return data;
}
