import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, likeTerm, pageParams, readJson } from '@/lib/http';
import { pressPayload } from '@/lib/press-payload';

/** Ro'yxat saytda qaysi sahifada chiqadi (sahifadagi `press` bloki bo'yicha) */
const pageOfList = (db, list) => db.prepare(`
  SELECT p.slug, json_extract(p.data, '$.title') AS title FROM pages p, json_each(p.data, '$.blocks') b
  WHERE json_extract(b.value, '$.type') = 'press' AND json_extract(b.value, '$.list') = ? LIMIT 1
`).get(list) ?? null;

export const GET = adminRoute('content', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req);
  const list = Number(sp.get('list')) || 18;
  const where = ['list = ?'];
  const args = [list];
  if (sp.get('q')) {
    where.push("(title LIKE ? ESCAPE '\\' OR text LIKE ? ESCAPE '\\')");
    args.push(likeTerm(sp.get('q')), likeTerm(sp.get('q')));
  }
  const status = sp.get('status');
  if (status === 'published' || status === 'draft') {
    where.push('status = ?');
    args.push(status);
  }
  const clause = `WHERE ${where.join(' AND ')}`;
  const db = getDb();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM press ${clause}`).get(...args).c,
    page,
    size,
    counts: Object.fromEntries(db.prepare('SELECT list, COUNT(*) c FROM press GROUP BY list').all().map((r) => [r.list, r.c])),
    stat: db.prepare(`SELECT COUNT(*) AS "all", COALESCE(SUM(status = 'published'), 0) AS published,
      COALESCE(SUM(status = 'draft'), 0) AS draft, MAX(date) AS lastDate, MIN(date) AS firstDate,
      MAX(updated_at) AS lastEdit FROM press WHERE list = ?`).get(list),
    sitePage: pageOfList(db, list),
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
