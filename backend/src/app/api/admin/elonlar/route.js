import { elonAdminList, elonAdminSave, ELON_LISTS } from '@/lib/archive';
import { elonPayload } from '@/lib/archive-payload';
import { contentChanged } from '@/lib/audit';
import { adminRoute, pageParams, readJson } from '@/lib/http';

export const GET = adminRoute('content', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 15);
  const list = Number(sp.get('list'));
  const status = ['draft', 'published'].includes(sp.get('status')) ? sp.get('status') : null;
  const data = elonAdminList({ list: ELON_LISTS.includes(list) ? list : ELON_LISTS[0], q: sp.get('q')?.slice(0, 100), status, limit: size, offset });
  return { ...data, page, size };
});

export const POST = adminRoute('content', async ({ req, user }) => {
  const p = elonPayload(await readJson(req));
  const id = elonAdminSave(null, p);
  contentChanged(user, 'create', 'elon', id, p.title);
  return { ok: true, id };
});
