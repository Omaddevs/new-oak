// Statistika: boshqaruv paneli va batafsil sahifalar uchun umumiy hisoblar.
import { fmtDate } from './format.js';
import { getDb } from './db.js';

export const DAY = 86400000;
export const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
export const MONTHS_FULL = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];

// Ko'rishlar turlari. Materiallar yangiliklar bilan bitta guruhda
export const CATS = [
  { id: 'yangilik', label: 'Yangilik va materiallar' },
  { id: 'elon', label: 'E’lonlar' },
  { id: 'himoya', label: 'Himoya e’lonlari' },
];
export const STACK_TONES = ['blue', 'pink', 'green'];
export const CAT_SQL = "CASE WHEN v.kind = 'news' THEN COALESCE(n.type, 'yangilik') WHEN v.kind = 'material' THEN 'yangilik' ELSE v.kind END";

export const addDays = (iso, k) => new Date(Date.parse(iso) + k * DAY).toISOString().slice(0, 10);
export const addMonths = (key, k) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7);
};
export const sum = (a) => a.reduce((s, v) => s + v, 0);
export const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
export const fmtPct = (v) => `${(v * 100).toFixed(1).replace('.', ',')}%`;
export const fmtPos = (v) => v.toFixed(1).replace('.', ',');

/** Demo akkaunt namunaviy raqamlarni ko'radi; haqiqiy foydalanuvchi — faqat haqiqiy ma'lumotni */
export function isDemoUser(user) {
  // Rasmiy saytda soxta raqam hech qachon ko'rinmasin
  if (process.env.NODE_ENV === 'production') return false;
  const env = process.env.DASHBOARD_DEMO;
  return env === '0' ? false : env === '1' || Boolean(user?.isDemo);
}

/** Davr ro'yxatdan tanlanadi, noma'lum qiymat bo'lsa standart qaytadi */
export const pickOption = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

/** Joriy so'rov parametrlariga o'zgartirish kiritib havola yasaydi (bo'sh qiymat olib tashlanadi) */
export function withQuery(path, params, patch = {}) {
  const merged = { ...params, ...patch };
  const qs = new URLSearchParams(Object.entries(merged).filter(([, v]) => v !== undefined && v !== null && v !== ''));
  const s = qs.toString();
  return s ? `${path}?${s}` : path;
}

const short = (iso) => fmtDate(iso).slice(0, 5);

/** Davrni ustunlarga bo'ladi: 31 kungacha — kunlar, undan uzun — oxiridan sanalgan 7 kunliklar */
export function bucketDays(from, to) {
  const days = Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;
  if (days <= 31) {
    return Array.from({ length: days }, (_, i) => {
      const d = addDays(from, i);
      return { label: short(d), title: fmtDate(d), from: d, to: d };
    });
  }
  const out = [];
  for (let end = to; end >= from; end = addDays(end, -7)) {
    const start = addDays(end, -6) < from ? from : addDays(end, -6);
    out.unshift({ label: short(start), title: `${short(start)} – ${short(end)}`, from: start, to: end });
  }
  return out;
}

/** { 'YYYY-MM-DD': qiymat } jadvalidan oraliq yig'indisi. pick — qiymatdan son oladi */
export function sumDays(map, from, to, pick = (v) => v) {
  let total = 0;
  for (const [day, v] of Object.entries(map)) if (day >= from && day <= to) total += pick(v);
  return total;
}

/** Ko'rish yozuvining nomi: yangilik sarlavhasi, material nusxasi yoki raqam */
export function refTitle(kind, ref, newsTitle) {
  if (newsTitle) return newsTitle;
  const table = kind === 'material' ? 'materials' : kind === 'himoya' ? 'elonlar' : null;
  const row = table && /^\d{1,7}$/.test(ref) ? getDb().prepare(`SELECT title FROM ${table} WHERE id = ?`).get(Number(ref)) : null;
  return row?.title ?? (kind === 'himoya' ? `Himoya e’loni №${ref}` : `Material №${ref}`);
}

export const refLabel = (kind, newsType) => (kind === 'news' ? (newsType === 'elon' ? 'E’lon' : 'Yangilik') : kind === 'himoya' ? 'Himoya' : 'Material');

/**
 * Ko'rishlar: kunlar bo'yicha turlarga ajratilgan son va har bir material.
 * Natija: { byDay: { sana: [yangilik, elon, himoya] }, items: [{ key, title, image, href, cat, label, date, cur, prev }] }
 */
export function viewsDetail(db, { from, to, prevFrom }) {
  const byDay = {};
  const dayRows = db.prepare(`SELECT v.day, ${CAT_SQL} k, SUM(v.n) c FROM views v LEFT JOIN news n ON v.kind = 'news' AND n.public_id = v.ref
    WHERE v.day >= ? AND v.day <= ? GROUP BY v.day, k`).all(prevFrom, to);
  for (const r of dayRows) {
    const i = CATS.findIndex((c) => c.id === r.k);
    if (i >= 0) (byDay[r.day] ??= [0, 0, 0])[i] += r.c;
  }
  const items = db.prepare(`SELECT v.kind, v.ref, ${CAT_SQL} k,
      SUM(CASE WHEN v.day >= @from THEN v.n ELSE 0 END) cur,
      SUM(CASE WHEN v.day < @from THEN v.n ELSE 0 END) prev,
      n.id, n.title, n.image, n.type, n.date
    FROM views v LEFT JOIN news n ON v.kind = 'news' AND n.public_id = v.ref
    WHERE v.day >= @prevFrom AND v.day <= @to
    GROUP BY v.kind, v.ref HAVING cur > 0 ORDER BY cur DESC`).all({ from, to, prevFrom }).map((r) => ({
    key: `${r.kind}:${r.ref}`,
    title: refTitle(r.kind, r.ref, r.title),
    image: r.image ?? null,
    href: r.id ? `/admin/yangiliklar/${r.id}` : null,
    cat: r.k,
    label: refLabel(r.kind, r.type),
    date: r.date ?? null,
    cur: r.cur,
    prev: r.prev,
  }));
  return { byDay, items };
}

/**
 * Murojaatlar. came va closed: { sana: son } (oldingi davr bilan birga).
 * byStatus, byKind, avgCloseHours — tanlangan davrda kelganlar bo'yicha; pending — hozirgi holat.
 */
export function appealsDetail(db, { from, to, prevFrom }) {
  const perDay = (col, where) => Object.fromEntries(db.prepare(`SELECT date(${col}, '+5 hours') d, COUNT(*) c FROM appeals
    WHERE date(${col}, '+5 hours') BETWEEN ? AND ? ${where} GROUP BY d`).all(prevFrom, to).map((r) => [r.d, r.c]));
  const inRange = "date(created_at, '+5 hours') BETWEEN ? AND ?";
  const group = (col) => Object.fromEntries(db.prepare(`SELECT ${col} k, COUNT(*) c FROM appeals WHERE ${inRange} GROUP BY ${col}`).all(from, to).map((r) => [r.k, r.c]));
  return {
    came: perDay('created_at', ''),
    closed: perDay('updated_at', "AND status IN ('done','rejected')"),
    byStatus: group('status'),
    byKind: group('kind'),
    pending: db.prepare("SELECT COUNT(*) c FROM appeals WHERE status IN ('new','in_progress')").get().c,
    avgCloseHours: db.prepare(`SELECT AVG((julianday(updated_at) - julianday(created_at)) * 24) h FROM appeals
      WHERE ${inRange} AND status IN ('done','rejected')`).get(from, to).h,
  };
}
