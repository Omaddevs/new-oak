import { randomBytes } from 'node:crypto';
import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, pageParams, readJson } from '@/lib/http';
import { listNews } from '@/lib/news-admin';
import { newsPayload } from '@/lib/news-payload';

export const GET = adminRoute('content', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req);
  const pick = (name, allowed) => (allowed.includes(sp.get(name)) ? sp.get(name) : '');
  return listNews({
    q: sp.get('q'),
    type: pick('type', ['yangilik', 'elon']),
    status: pick('status', ['draft', 'published']),
    image: pick('image', ['none']),
    sort: sp.get('sort'),
    page,
    size,
    offset,
  });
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
