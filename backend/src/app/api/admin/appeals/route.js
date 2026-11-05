import { getDb } from '@/lib/db';
import { appealsFilter } from '@/lib/appeals-filter';
import { adminRoute, pageParams } from '@/lib/http';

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
    items: db.prepare(`SELECT * FROM appeals ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, offset),
  };
});
