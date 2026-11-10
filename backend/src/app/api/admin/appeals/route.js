import { getDb } from '@/lib/db';
import { appealsFilter } from '@/lib/appeals-filter';
import { adminRoute, pageParams } from '@/lib/http';

const DAYS = 14;

/** Ko'rsatkichlar: turlar, holatlar (tanlangan tur bo'yicha) va oxirgi 14 kun (Toshkent vaqti) */
function stats(db, kind) {
  const kinds = { contact: { total: 0, new: 0 }, corruption: { total: 0, new: 0 }, chat: { total: 0, new: 0 } };
  for (const r of db.prepare("SELECT kind, COUNT(*) total, SUM(status = 'new') new FROM appeals GROUP BY kind").all()) {
    kinds[r.kind] = { total: r.total, new: r.new ?? 0 };
  }
  const scope = ['contact', 'corruption', 'chat'].includes(kind) ? 'WHERE kind = ?' : '';
  const args = scope ? [kind] : [];
  const byStatus = Object.fromEntries(db.prepare(`SELECT status, COUNT(*) c FROM appeals ${scope} GROUP BY status`).all(...args).map((r) => [r.status, r.c]));
  const rows = db.prepare(`SELECT date(created_at, '+5 hours') d, COUNT(*) c FROM appeals
    ${scope ? `${scope} AND` : 'WHERE'} created_at >= datetime('now', '-${DAYS + 1} days') GROUP BY d`).all(...args);
  const map = Object.fromEntries(rows.map((r) => [r.d, r.c]));
  const now = Date.now() + 5 * 3600e3;
  const daily = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(now - (DAYS - 1 - i) * 86400e3).toISOString().slice(0, 10);
    return { d, c: map[d] ?? 0 };
  });
  return { kinds, byStatus, daily };
}

export const GET = adminRoute('appeals', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req);
  const { clause, args } = appealsFilter(sp);
  const db = getDb();
  const newCounts = db.prepare("SELECT kind, COUNT(*) c FROM appeals WHERE status = 'new' GROUP BY kind").all();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM appeals ${clause}`).get(...args).c,
    page,
    size,
    newCounts: Object.fromEntries(newCounts.map((r) => [r.kind, r.c])),
    stats: stats(db, sp.get('kind')),
    items: db.prepare(`SELECT * FROM appeals ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, offset),
  };
});
