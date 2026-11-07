import { audit } from '@/lib/audit';
import { deleteUserSessions } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { adminRoute, fail } from '@/lib/http';
import { resetTwoFactor } from '@/lib/two-factor';

/** Telefon va zaxira kodlarini yo'qotgan xodim uchun. O'zinikini tiklab bo'lmaydi: ikkinchi bosqich ma'nosi qolmaydi */
export const DELETE = adminRoute('users', async ({ user, params }) => {
  const row = getDb().prepare('SELECT id, name FROM users WHERE id = ?').get(params.id) ?? fail(404, 'Foydalanuvchi topilmadi');
  if (row.id === user.id) fail(400, 'O‘zingizning tasdiqingizni boshqa administrator tiklashi kerak');
  resetTwoFactor(row.id);
  deleteUserSessions(row.id);
  audit(user, 'update', 'user', row.id, `${row.name}: ikki bosqichli tasdiq tiklandi`);
  return { ok: true };
});
