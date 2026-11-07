import { materialAdminGet, materialAdminSave, materialDelete } from '@/lib/archive';
import { materialPayload } from '@/lib/archive-payload';
import { contentChanged } from '@/lib/audit';
import { adminRoute, fail, readJson } from '@/lib/http';

const find = (id) => (/^\d{1,9}$/.test(id) && materialAdminGet(Number(id))) || fail(404, 'Material topilmadi');

export const GET = adminRoute('content', async ({ params }) => find(params.id));

export const PUT = adminRoute('content', async ({ req, user, params }) => {
  find(params.id);
  const p = materialPayload(await readJson(req));
  materialAdminSave(Number(params.id), p);
  contentChanged(user, 'update', 'material', params.id, p.title);
  return { ok: true };
});

export const DELETE = adminRoute('content', async ({ user, params }) => {
  const row = find(params.id);
  materialDelete(Number(params.id));
  contentChanged(user, 'delete', 'material', params.id, row.title);
  return { ok: true };
});
