import { elonAdminGet, elonAdminSave, elonDelete } from '@/lib/archive';
import { elonPayload } from '@/lib/archive-payload';
import { contentChanged } from '@/lib/audit';
import { adminRoute, fail, readJson } from '@/lib/http';

const find = (id) => (/^\d{1,9}$/.test(id) && elonAdminGet(Number(id))) || fail(404, 'E’lon topilmadi');

export const GET = adminRoute('content', async ({ params }) => find(params.id));

export const PUT = adminRoute('content', async ({ req, user, params }) => {
  find(params.id);
  const p = elonPayload(await readJson(req));
  elonAdminSave(Number(params.id), p);
  contentChanged(user, 'update', 'elon', params.id, p.title);
  return { ok: true };
});

export const DELETE = adminRoute('content', async ({ user, params }) => {
  const row = find(params.id);
  elonDelete(Number(params.id));
  contentChanged(user, 'delete', 'elon', params.id, row.title);
  return { ok: true };
});
