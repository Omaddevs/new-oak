import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson, str } from '@/lib/http';
import { RESERVED_SLUGS, SLUG, pagePayload } from '@/lib/page-payload';

export const GET = adminRoute('content', async () => {
  const rows = getDb().prepare(`
    SELECT slug, status, updated_at, updated_by,
      json_extract(data, '$.title') AS title,
      json_extract(data, '$.section') AS section,
      json_array_length(data, '$.blocks') AS blocks
    FROM pages ORDER BY position, slug
  `).all();
  return { items: rows };
});

export const POST = adminRoute('content', async ({ req, user }) => {
  const body = await readJson(req);
  const slug = str(body.slug, 120);
  if (!SLUG.test(slug)) fail(400, 'Manzil faqat lotin harflari, raqam va “-” dan iborat bo‘lsin', { slug: true });
  if (RESERVED_SLUGS.has(slug)) fail(400, 'Bu manzil sayt uchun band qilingan', { slug: true });
  const db = getDb();
  if (db.prepare('SELECT 1 FROM pages WHERE slug = ?').get(slug)) fail(409, 'Bunday manzilli sahifa mavjud', { slug: true });
  const { data, status } = pagePayload({ ...body, data: { blocks: [], ...body.data } });
  const { position } = db.prepare('SELECT COALESCE(MAX(position), 0) + 1 AS position FROM pages').get();
  db.prepare('INSERT INTO pages (slug, status, data, position, updated_by) VALUES (?, ?, ?, ?, ?)')
    .run(slug, status, JSON.stringify(data), position, user.name);
  contentChanged(user, 'create', 'page', slug, data.title);
  return { ok: true, slug };
});
