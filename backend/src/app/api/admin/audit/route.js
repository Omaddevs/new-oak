import { getDb } from '@/lib/db';
import { adminRoute, likeTerm, pageParams } from '@/lib/http';

export const GET = adminRoute('audit', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 30);
  const where = [];
  const args = [];
  if (sp.get('entity')) { where.push('entity = ?'); args.push(sp.get('entity')); }
  if (sp.get('q')) {
    const t = likeTerm(sp.get('q'));
    where.push("(user_name LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\')");
    args.push(t, t);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const db = getDb();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM audit ${clause}`).get(...args).c,
    page,
    size,
    items: db.prepare(`SELECT * FROM audit ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, offset),
  };
});
