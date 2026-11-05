import { contentChanged } from '@/lib/audit';
import { newsRow } from '@/lib/content';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson } from '@/lib/http';
import { newsPayload } from '@/lib/news-payload';

const find = (id) => getDb().prepare('SELECT * FROM news WHERE id = ?').get(id) ?? fail(404, 'Yozuv topilmadi');

export const GET = adminRoute('content', async ({ params }) => newsRow(find(params.id)));

export const PUT = adminRoute('content', async ({ req, user, params }) => {
  find(params.id);
  const p = newsPayload(await readJson(req));
  getDb().prepare(`
    UPDATE news SET type=@type, status=@status, title=@title, excerpt=@excerpt, body=@body, date=@date,
      image=@image, images=@images, source_url=@source_url, updated_at=datetime('now')
    WHERE id=@id
  `).run({ ...p, id: params.id });
  contentChanged(user, 'update', 'news', params.id, p.title);
  return { ok: true };
});

export const DELETE = adminRoute('content', async ({ user, params }) => {
  const row = find(params.id);
  getDb().prepare('DELETE FROM news WHERE id = ?').run(params.id);
  contentChanged(user, 'delete', 'news', params.id, row.title);
  return { ok: true };
});
