import { deleteMaterialOfHref } from '@/lib/archive';
import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson } from '@/lib/http';
import { pressPayload } from '@/lib/press-payload';

const find = (id) => getDb().prepare('SELECT * FROM press WHERE id = ?').get(id) ?? fail(404, 'Yozuv topilmadi');

export const PUT = adminRoute('content', async ({ req, user, params }) => {
  find(params.id);
  const p = pressPayload(await readJson(req));
  getDb().prepare(`
    UPDATE press SET list=@list, status=@status, date=@date, title=@title, text=@text, href=@href, img=@img,
      updated_at=datetime('now') WHERE id=@id
  `).run({ ...p, id: params.id });
  contentChanged(user, 'update', 'press', params.id, p.title);
  return { ok: true };
});

export const DELETE = adminRoute('content', async ({ user, params }) => {
  const row = find(params.id);
  getDb().prepare('DELETE FROM press WHERE id = ?').run(params.id);
  deleteMaterialOfHref(row.href);
  contentChanged(user, 'delete', 'press', params.id, row.title);
  return { ok: true };
});
