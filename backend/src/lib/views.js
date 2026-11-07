// Sahifa ko'rishlari hisobi. Bir kishining bir sahifani kun davomida qayta ochishi bitta ko'rish hisoblanadi.
import { getDb } from './db.js';
import { limited } from './http.js';

export const VIEW_KINDS = new Set(['news', 'material', 'himoya']);
export const REF = /^[a-z0-9-]{1,80}$/i;
const OAK_ID = /^\d{1,7}$/; // material va himoya e'lonlari: oak.uz sahifa raqami
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|headless|lighthouse|python|curl|wget|httpclient/i;
// Bitta IP ortida (ofis, mobil operator) ko'p odam bo'lishi mumkin, lekin cheksiz emas: cookie'siz so'rovlar bilan sun'iy oshirishga to'siq
const MAX_VISITORS_PER_IP = 200;
const DAY_MS = 86400000;

const pruned = (globalThis.__oakViewsPruned ??= { day: '' });

/** Toshkent vaqti bo'yicha bugungi sana */
export const tashkentDay = (ms = Date.now()) => new Date(ms + 5 * 3600000).toISOString().slice(0, 10);

/** Ko'rishni yozadi. Hisoblangan bo'lsa true */
export function recordView({ kind, ref, visitor, ip, userAgent }) {
  if (!VIEW_KINDS.has(kind) || !REF.test(String(ref ?? ''))) return false;
  if (!userAgent || BOT.test(userAgent)) return false;
  const db = getDb();
  // Faqat mavjud sahifa hisoblanadi: to'qima manzillar bazani to'ldirmasin va statistikani buzmasin
  const exists = kind === 'news'
    ? db.prepare("SELECT 1 FROM news WHERE public_id = ? AND status = 'published'").get(String(ref))
    : OAK_ID.test(String(ref)) && db.prepare(`SELECT 1 FROM ${kind === 'himoya' ? 'elonlar' : 'materials'} WHERE id = ? AND status = 'published'`).get(Number(ref));
  if (!exists) return false;
  const day = tashkentDay();
  const key = [day, kind, String(ref), visitor];
  if (pruned.day !== day) {
    db.prepare('DELETE FROM view_seen WHERE day < ?').run(day);
    pruned.day = day;
  }
  if (db.prepare('SELECT 1 FROM view_seen WHERE day = ? AND kind = ? AND ref = ? AND visitor = ?').get(...key)) return false;
  if (limited(`viewip:${ip}|${kind}|${ref}`, MAX_VISITORS_PER_IP, DAY_MS)) return false;
  db.transaction(() => {
    db.prepare('INSERT OR IGNORE INTO view_seen (day, kind, ref, visitor) VALUES (?, ?, ?, ?)').run(...key);
    db.prepare(`INSERT INTO views (kind, ref, day, n) VALUES (?, ?, ?, 1)
      ON CONFLICT(kind, ref, day) DO UPDATE SET n = n + 1`).run(kind, String(ref), day);
  })();
  return true;
}
