import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson } from '@/lib/http';
import { pagePayload } from '@/lib/page-payload';

const KEEP_REVISIONS = 30;

const find = (slug) => getDb().prepare('SELECT * FROM pages WHERE slug = ?').get(slug) ?? fail(404, 'Sahifa topilmadi');

/** Saqlashdan oldingi holatni tarixga yozadi (oxirgi 30 tasi saqlanadi) */
function saveRevision(row, userName) {
  const db = getDb();
  db.prepare('INSERT INTO page_revisions (slug, status, data, created_by) VALUES (?, ?, ?, ?)')
    .run(row.slug, row.status, row.data, userName);
  db.prepare(`DELETE FROM page_revisions WHERE slug = ? AND id NOT IN
    (SELECT id FROM page_revisions WHERE slug = ? ORDER BY id DESC LIMIT ${KEEP_REVISIONS})`).run(row.slug, row.slug);
}

export const GET = adminRoute('content', async ({ params }) => {
  const row = find(params.slug);
  return { slug: row.slug, status: row.status, updated_at: row.updated_at, updated_by: row.updated_by, data: JSON.parse(row.data) };
});

export const PUT = adminRoute('content', async ({ req, user, params }) => {
  const row = find(params.slug);
  const { data, status } = pagePayload(await readJson(req, 8 * 1024 * 1024));
  const db = getDb();
  db.transaction(() => {
    saveRevision(row, user.name);
    db.prepare("UPDATE pages SET data = ?, status = ?, updated_by = ?, updated_at = datetime('now') WHERE slug = ?")
      .run(JSON.stringify(data), status, user.name, params.slug);
    contentChanged(user, 'update', 'page', params.slug, data.title);
  })();
  return { ok: true };
});

export const DELETE = adminRoute('content', async ({ user, params }) => {
  const row = find(params.slug);
  const db = getDb();
  db.transaction(() => {
    db.prepare('DELETE FROM pages WHERE slug = ?').run(params.slug);
    db.prepare('DELETE FROM page_revisions WHERE slug = ?').run(params.slug);
    contentChanged(user, 'delete', 'page', params.slug, JSON.parse(row.data).title);
  })();
  return { ok: true };
});
