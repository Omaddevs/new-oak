import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, likeTerm, pageParams, readJson } from '@/lib/http';
import { pressPayload } from '@/lib/press-payload';

export const GET = adminRoute('content', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req);
  const where = ['list = ?'];
  const args = [Number(sp.get('list')) || 18];
  if (sp.get('q')) {
    where.push("(title LIKE ? ESCAPE '\\' OR text LIKE ? ESCAPE '\\')");
    args.push(likeTerm(sp.get('q')), likeTerm(sp.get('q')));
  }
  const clause = `WHERE ${where.join(' AND ')}`;
  const db = getDb();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM press ${clause}`).get(...args).c,
    page,
    size,
    counts: Object.fromEntries(db.prepare('SELECT list, COUNT(*) c FROM press GROUP BY list').all().map((r) => [r.list, r.c])),
    items: db.prepare(`SELECT * FROM press ${clause} ORDER BY position, id LIMIT ? OFFSET ?`).all(...args, size, offset),
  };
});

export const POST = adminRoute('content', async ({ req, user }) => {
  const p = pressPayload(await readJson(req));
  const db = getDb();
  // Yangi material ro'yxat boshiga chiqadi
  const { top } = db.prepare('SELECT COALESCE(MIN(position), 0) - 1 AS top FROM press WHERE list = ?').get(p.list);
  const { lastInsertRowid: id } = db.prepare(`
    INSERT INTO press (list, position, status, date, title, text, href, img)
    VALUES (@list, @top, @status, @date, @title, @text, @href, @img)
  `).run({ ...p, top });
  contentChanged(user, 'create', 'press', id, p.title);
  return { ok: true, id: Number(id) };
});
