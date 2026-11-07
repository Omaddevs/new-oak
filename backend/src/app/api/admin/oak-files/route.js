import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, likeTerm, pageParams } from '@/lib/http';
import { deleteOakFile } from '@/lib/oak-files';

const urlOf = (rel) => `/oak-fayl/${rel.split('/').map(encodeURIComponent).join('/')}`;

/** Eski saytdan ko'chirilgan fayllar */
export const GET = adminRoute('files', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 15);
  const q = sp.get('q')?.slice(0, 200);
  const where = q ? "WHERE rel LIKE ? ESCAPE '\\'" : '';
  const args = q ? [likeTerm(q)] : [];
  const db = getDb();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM oak_files ${where}`).get(...args).c,
    page,
    size,
    items: db.prepare(`SELECT * FROM oak_files ${where} ORDER BY rel LIMIT ? OFFSET ?`).all(...args, size, offset).map((f) => ({ ...f, url: urlOf(f.rel) })),
  };
});

export const DELETE = adminRoute('files', async ({ req, user }) => {
  const rel = new URL(req.url).searchParams.get('rel') ?? '';
  if (!getDb().prepare('SELECT 1 FROM oak_files WHERE rel = ?').get(rel)) fail(404, 'Fayl topilmadi');
  await deleteOakFile(rel);
  audit(user, 'delete', 'file', null, rel);
  return { ok: true };
});
