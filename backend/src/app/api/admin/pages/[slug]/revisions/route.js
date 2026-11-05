import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson } from '@/lib/http';

export const GET = adminRoute('content', async ({ params }) => ({
  items: getDb().prepare('SELECT id, status, created_by, created_at FROM page_revisions WHERE slug = ? ORDER BY id DESC').all(params.slug),
}));

/** Tarixdagi holatni tiklash. Hozirgi holat ham tarixga tushadi — tiklashni qaytarish mumkin */
export const POST = adminRoute('content', async ({ req, user, params }) => {
  const { id } = await readJson(req, 1024);
  const db = getDb();
  const page = db.prepare('SELECT * FROM pages WHERE slug = ?').get(params.slug) ?? fail(404, 'Sahifa topilmadi');
  const rev = db.prepare('SELECT * FROM page_revisions WHERE id = ? AND slug = ?').get(id, params.slug) ?? fail(404, 'Tarix yozuvi topilmadi');
  db.transaction(() => {
    db.prepare('INSERT INTO page_revisions (slug, status, data, created_by) VALUES (?, ?, ?, ?)')
      .run(page.slug, page.status, page.data, user.name);
    db.prepare("UPDATE pages SET data = ?, status = ?, updated_by = ?, updated_at = datetime('now') WHERE slug = ?")
      .run(rev.data, rev.status, user.name, params.slug);
    contentChanged(user, 'restore', 'page', params.slug, JSON.parse(rev.data).title);
  })();
  return { ok: true };
});
