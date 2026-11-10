import fs from 'node:fs/promises';
import path from 'node:path';
import { audit } from '@/lib/audit';
import { UPLOADS_DIR, getDb } from '@/lib/db';
import { fileUsage as usedIn } from '@/lib/file-usage';
import { adminRoute, fail } from '@/lib/http';

export const DELETE = adminRoute('files', async ({ user, params }) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM files WHERE id = ?').get(params.id) ?? fail(404, 'Fayl topilmadi');
  const used = usedIn(row.stored);
  if (used.length) fail(409, `Fayl işlatilmoqda: ${used.join(', ')}. Avval u yerdan olib taşlang.`);
  db.prepare('DELETE FROM files WHERE id = ?').run(params.id);
  await fs.rm(path.join(UPLOADS_DIR, row.stored), { force: true });
  audit(user, 'delete', 'file', params.id, row.name);
  return { ok: true };
});
