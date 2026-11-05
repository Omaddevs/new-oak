import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, readJson } from '@/lib/http';
import { mediaPayload } from '@/lib/media-payload';

export const GET = adminRoute('content', async ({ req }) => {
  const kind = new URL(req.url).searchParams.get('kind') === 'audio' ? 'audio' : 'video';
  return { items: getDb().prepare('SELECT * FROM media WHERE kind = ? ORDER BY date DESC, id DESC').all(kind) };
});

export const POST = adminRoute('content', async ({ req, user }) => {
  const p = mediaPayload(await readJson(req));
  const { lastInsertRowid: id } = getDb().prepare(`
    INSERT INTO media (kind, status, title, date, youtube, src, poster, duration)
    VALUES (@kind, @status, @title, @date, @youtube, @src, @poster, @duration)
  `).run(p);
  contentChanged(user, 'create', 'media', id, p.title);
  return { ok: true, id: Number(id) };
});
