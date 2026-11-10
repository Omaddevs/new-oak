import { elonAdminList, elonAdminSave, elonAdminStats, ELON_LISTS } from '@/lib/archive';
import { elonPayload } from '@/lib/archive-payload';
import { contentChanged } from '@/lib/audit';
import { adminRoute, pageParams, readJson } from '@/lib/http';

export const GET = adminRoute('content', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 15);
  const asked = Number(sp.get('list'));
  const list = ELON_LISTS.includes(asked) ? asked : ELON_LISTS[0];
  const status = ['draft', 'published'].includes(sp.get('status')) ? sp.get('status') : null;
  const degree = ['PhD', 'DSc', 'other'].includes(sp.get('degree')) ? sp.get('degree') : null;
  const sort = sp.get('sort') === 'views' ? 'views' : 'date';
  const data = elonAdminList({ list, q: sp.get('q')?.slice(0, 100), status, degree, sort, limit: size, offset });
  // Ko'rsatkichlar alohida so'raladi: sahifa almashganda qayta hisoblanmaydi
  if (sp.get('stats') === '1') data.stats = Object.fromEntries(ELON_LISTS.map((l) => [l, elonAdminStats(l)]));
  return { ...data, page, size };
});

export const POST = adminRoute('content', async ({ req, user }) => {
  const p = elonPayload(await readJson(req));
  const id = elonAdminSave(null, p);
  contentChanged(user, 'create', 'elon', id, p.title);
  return { ok: true, id };
});
