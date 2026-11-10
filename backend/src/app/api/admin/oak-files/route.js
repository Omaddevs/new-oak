import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, likeTerm, pageParams } from '@/lib/http';
import { deleteOakFile } from '@/lib/oak-files';

const urlOf = (rel) => `/oak-fayl/${rel.split('/').map(encodeURIComponent).join('/')}`;

const KINDS = {
  image: "type LIKE 'image/%'",
  pdf: "type = 'application/pdf'",
  other: "type NOT LIKE 'image/%' AND type != 'application/pdf'",
};

/** Eski saytdan ko'chirilgan fayllar. kind: image | pdf | other; sort: name | size */
export const GET = adminRoute('files', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 15);
  const q = sp.get('q')?.slice(0, 200);
  const kind = KINDS[sp.get('kind')] ? sp.get('kind') : '';
  const cond = [];
  const args = [];
  if (q) { cond.push("rel LIKE ? ESCAPE '\\'"); args.push(likeTerm(q)); }
  if (kind) cond.push(KINDS[kind]);
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';
  const order = sp.get('sort') === 'size' ? 'size DESC, rel' : 'rel';
  const db = getDb();
  const facet = (w) => db.prepare(`SELECT COUNT(*) count, COALESCE(SUM(size), 0) size FROM oak_files${w ? ` WHERE ${w}` : ''}`).get();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM oak_files ${where}`).get(...args).c,
    page,
    size,
    items: db.prepare(`SELECT * FROM oak_files ${where} ORDER BY ${order} LIMIT ? OFFSET ?`).all(...args, size, offset).map((f) => ({ ...f, url: urlOf(f.rel) })),
    facets: { all: facet(''), ...Object.fromEntries(Object.entries(KINDS).map(([k, w]) => [k, facet(w)])) },
  };
});

export const DELETE = adminRoute('files', async ({ req, user }) => {
  const rel = new URL(req.url).searchParams.get('rel') ?? '';
  if (!getDb().prepare('SELECT 1 FROM oak_files WHERE rel = ?').get(rel)) fail(404, 'Fayl topilmadi');
  await deleteOakFile(rel);
  audit(user, 'delete', 'file', null, rel);
  return { ok: true };
});
