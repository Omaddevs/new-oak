import { audit } from '@/lib/audit';
import { deleteUserSessions } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { adminRoute, fail } from '@/lib/http';
import { canManageRole } from '@/lib/roles';
import { resetTwoFactor } from '@/lib/two-factor';

/** Telefon va zaxira kodlarini yo'qotgan xodim uchun. O'zinikini tiklab bo'lmaydi: ikkinchi bosqich ma'nosi qolmaydi */
export const DELETE = adminRoute('users', async ({ user, params }) => {
  const row = getDb().prepare('SELECT id, name, role FROM users WHERE id = ?').get(params.id) ?? fail(404, 'Foydalanuvçi topilmadi');
  if (row.id === user.id) fail(400, 'Özingizning tasdiqingizni boşqa administrator tiklaşi kerak');
  if (!canManageRole(user, row.role)) fail(403, 'Super administrator tasdiqini faqat Super administrator tiklay oladi');
  resetTwoFactor(row.id);
  deleteUserSessions(row.id);
  audit(user, 'update', 'user', row.id, `${row.name}: ikki bosqiçli tasdiq tiklandi`);
  return { ok: true };
});
