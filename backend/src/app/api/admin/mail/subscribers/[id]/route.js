import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail } from '@/lib/http';
import { maskEmail } from '@/lib/newsletter';

/** DELETE — obunachini butunlay o'chiradi (navbatdagi xatlari bilan) */
export const DELETE = adminRoute('settings', async ({ user, params }) => {
  const db = getDb();
  const row = db.prepare('SELECT id, email FROM subscribers WHERE id = ?').get(Number(params.id)) ?? fail(404, 'Obunaçi topilmadi');
  db.prepare('DELETE FROM subscribers WHERE id = ?').run(row.id);
  audit(user, 'delete', 'subscriber', row.id, maskEmail(row.email));
  return { ok: true };
});
