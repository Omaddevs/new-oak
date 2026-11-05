import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson, str } from '@/lib/http';

const STATUSES = ['new', 'in_progress', 'done', 'rejected'];
const find = (id) => getDb().prepare('SELECT * FROM appeals WHERE id = ?').get(id) ?? fail(404, 'Murojaat topilmadi');

export const PATCH = adminRoute('appeals', async ({ req, user, params }) => {
  const row = find(params.id);
  const body = await readJson(req, 32 * 1024);
  const status = STATUSES.includes(body.status) ? body.status : row.status;
  const note = body.note === undefined ? row.note : str(body.note, 5000);
  getDb().prepare("UPDATE appeals SET status = ?, note = ?, updated_at = datetime('now') WHERE id = ?").run(status, note, params.id);
  audit(user, 'update', 'appeal', params.id, status !== row.status ? `Holat: ${row.status} → ${status}` : 'Izoh yangilandi');
  return { ok: true };
});

export const DELETE = adminRoute('users', async ({ user, params }) => {
  find(params.id);
  getDb().prepare('DELETE FROM appeals WHERE id = ?').run(params.id);
  audit(user, 'delete', 'appeal', params.id, 'Murojaat o‘chirildi');
  return { ok: true };
});
