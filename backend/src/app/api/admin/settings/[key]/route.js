import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, assertSafeUrls, fail, readJson } from '@/lib/http';
import { settingMeta } from '@/lib/settings-meta';

export const GET = adminRoute('settings', async ({ params }) => {
  if (!settingMeta(params.key)) fail(404, 'Sozlama topilmadi');
  const row = getDb().prepare('SELECT value, updated_by, updated_at FROM settings WHERE key = ?').get(params.key)
    ?? fail(404, 'Sozlama topilmadi. Avval “npm run seed” ni ishga tushiring.');
  return { value: JSON.parse(row.value), updated_by: row.updated_by, updated_at: row.updated_at };
});

export const PUT = adminRoute('settings', async ({ req, user, params }) => {
  const meta = settingMeta(params.key);
  if (!meta) fail(404, 'Sozlama topilmadi');
  const { value } = await readJson(req, 4 * 1024 * 1024);
  if (value === undefined || value === null || typeof value !== 'object') fail(400, 'Qiymat noto‘g‘ri');

  const db = getDb();
  const current = db.prepare('SELECT value FROM settings WHERE key = ?').get(params.key);
  // Sayt komponentlari aniq shaklni kutadi: ro'yxat obyektga aylanib qolmasin
  if (current && Array.isArray(JSON.parse(current.value)) !== Array.isArray(value)) fail(400, 'Qiymat shakli noto‘g‘ri');
  assertSafeUrls(value);

  db.prepare(`
    INSERT INTO settings (key, value, updated_by) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = datetime('now')
  `).run(params.key, JSON.stringify(value), user.name);
  contentChanged(user, 'update', 'settings', params.key, meta.label);
  return { ok: true };
});
