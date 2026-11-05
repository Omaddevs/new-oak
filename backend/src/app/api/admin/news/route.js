import { randomBytes } from 'node:crypto';
import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, likeTerm, pageParams, readJson } from '@/lib/http';
import { newsPayload } from '@/lib/news-payload';

export const GET = adminRoute('content', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req);
  const where = [];
  const args = [];
  if (sp.get('q')) {
    where.push("(title LIKE ? ESCAPE '\\' OR excerpt LIKE ? ESCAPE '\\')");
    args.push(likeTerm(sp.get('q')), likeTerm(sp.get('q')));
  }
  if (['yangilik', 'elon'].includes(sp.get('type'))) { where.push('type = ?'); args.push(sp.get('type')); }
  if (['draft', 'published'].includes(sp.get('status'))) { where.push('status = ?'); args.push(sp.get('status')); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const db = getDb();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM news ${clause}`).get(...args).c,
    page,
    size,
    items: db.prepare(`SELECT id, public_id, type, status, title, date, image, updated_at FROM news ${clause} ORDER BY date DESC, id DESC LIMIT ? OFFSET ?`).all(...args, size, offset),
  };
});

export const POST = adminRoute('content', async ({ req, user }) => {
  const p = newsPayload(await readJson(req));
  const db = getDb();
  // Yangi yozuv manzili: /yangiliklar/n1a2b3c (oak.uz raqamlari bilan to'qnashmaydi)
  const publicId = `n${randomBytes(4).toString('hex')}`;
  const { lastInsertRowid: id } = db.prepare(`
    INSERT INTO news (public_id, type, status, title, excerpt, body, date, image, images, source_url)
    VALUES (@publicId, @type, @status, @title, @excerpt, @body, @date, @image, @images, @source_url)
  `).run({ ...p, publicId });
  contentChanged(user, 'create', 'news', id, p.title);
  return { ok: true, id: Number(id) };
});
