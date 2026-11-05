// Sahifa ko'rishlari hisobi. Bir kishining bir sahifani kun davomida qayta ochishi bitta ko'rish hisoblanadi.
import { getDb } from './db.js';

export const VIEW_KINDS = new Set(['news', 'material', 'himoya']);
const REF = /^[a-z0-9-]{1,80}$/i;
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|headless|lighthouse|python|curl|wget|httpclient/i;
const MAX_SEEN = 100000;

const seen = (globalThis.__oakViewsSeen ??= { day: '', keys: new Set() });

/** Toshkent vaqti bo'yicha bugungi sana */
export const tashkentDay = (ms = Date.now()) => new Date(ms + 5 * 3600000).toISOString().slice(0, 10);

/** Ko'rishni yozadi. Hisoblangan bo'lsa true */
export function recordView({ kind, ref, visitor, userAgent }) {
  if (!VIEW_KINDS.has(kind) || !REF.test(String(ref ?? ''))) return false;
  if (!userAgent || BOT.test(userAgent)) return false;
  const day = tashkentDay();
  if (seen.day !== day || seen.keys.size > MAX_SEEN) seen.keys = new Set();
  seen.day = day;
  const key = `${visitor}|${kind}|${ref}`;
  if (seen.keys.has(key)) return false;
  seen.keys.add(key);
  getDb().prepare(`INSERT INTO views (kind, ref, day, n) VALUES (?, ?, ?, 1)
    ON CONFLICT(kind, ref, day) DO UPDATE SET n = n + 1`).run(kind, String(ref), day);
  return true;
}
