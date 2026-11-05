import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson } from '@/lib/http';
import { mediaPayload } from '@/lib/media-payload';

const find = (id) => getDb().prepare('SELECT * FROM media WHERE id = ?').get(id) ?? fail(404, 'Yozuv topilmadi');

export const PUT = adminRoute('content', async ({ req, user, params }) => {
  find(params.id);
  const p = mediaPayload(await readJson(req));
  getDb().prepare(`
    UPDATE media SET kind=@kind, status=@status, title=@title, date=@date, youtube=@youtube, src=@src,
      poster=@poster, duration=@duration, updated_at=datetime('now') WHERE id=@id
  `).run({ ...p, id: params.id });
  contentChanged(user, 'update', 'media', params.id, p.title);
  return { ok: true };
});

export const DELETE = adminRoute('content', async ({ user, params }) => {
  const row = find(params.id);
  getDb().prepare('DELETE FROM media WHERE id = ?').run(params.id);
  contentChanged(user, 'delete', 'media', params.id, row.title);
  return { ok: true };
});
