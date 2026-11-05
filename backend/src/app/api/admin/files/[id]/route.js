import fs from 'node:fs/promises';
import path from 'node:path';
import { audit } from '@/lib/audit';
import { UPLOADS_DIR, getDb } from '@/lib/db';
import { adminRoute, fail } from '@/lib/http';

/** Fayl kontentda ishlatilmoqdami: ishlatilayotgan faylni o'chirish saytda buzilgan rasm qoldiradi */
function usedIn(stored) {
  const db = getDb();
  const t = `%/uploads/${stored}%`;
  const checks = [
    ['yangilik', 'SELECT COUNT(*) c FROM news WHERE image LIKE ? OR images LIKE ? OR body LIKE ?', 3],
    ['matbuot', 'SELECT COUNT(*) c FROM press WHERE img LIKE ? OR href LIKE ?', 2],
    ['mediateka', 'SELECT COUNT(*) c FROM media WHERE src LIKE ? OR poster LIKE ?', 2],
    ['sahifa', 'SELECT COUNT(*) c FROM pages WHERE data LIKE ?', 1],
    ['sozlama', 'SELECT COUNT(*) c FROM settings WHERE value LIKE ?', 1],
  ];
  return checks
    .map(([label, sql, n]) => ({ label, c: db.prepare(sql).get(...Array(n).fill(t)).c }))
    .filter((x) => x.c)
    .map((x) => `${x.c} ta ${x.label}`);
}

export const DELETE = adminRoute('files', async ({ user, params }) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM files WHERE id = ?').get(params.id) ?? fail(404, 'Fayl topilmadi');
  const used = usedIn(row.stored);
  if (used.length) fail(409, `Fayl ishlatilmoqda: ${used.join(', ')}. Avval u yerdan olib tashlang.`);
  db.prepare('DELETE FROM files WHERE id = ?').run(params.id);
  await fs.rm(path.join(UPLOADS_DIR, row.stored), { force: true });
  audit(user, 'delete', 'file', params.id, row.name);
  return { ok: true };
});
