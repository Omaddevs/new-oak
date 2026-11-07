import { audit } from '@/lib/audit';
import { currentToken, deleteUserSessions } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { adminRoute, durableLimited, fail, readJson, str } from '@/lib/http';
import { hashPassword, passwordProblem, verifyPassword } from '@/lib/password';

/** O'z profilini o'zgartirish: ism va/yoki parol (joriy parol talab qilinadi) */
export const PATCH = adminRoute(null, async ({ req, user }) => {
  const body = await readJson(req, 8192);
  const db = getDb();

  const name = str(body.name, 120);
  if (name.length < 2) fail(400, 'Ismni kiriting', { name: true });

  // Avval parol tekshiriladi: xato bo'lsa hech narsa saqlanmaydi
  let newHash = null;
  if (body.newPassword) {
    if (durableLimited(`profile-password:${user.id}`, 5, 15 * 60 * 1000)) fail(429, 'Urinishlar soni oshib ketdi. 15 daqiqadan keyin qayta urinib ko‘ring.');
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
    if (!(await verifyPassword(String(body.currentPassword ?? ''), row.password_hash))) {
      fail(400, 'Joriy parol noto‘g‘ri', { currentPassword: true });
    }
    const problem = passwordProblem(body.newPassword, user.phone);
    if (problem) fail(400, problem, { newPassword: true });
    newHash = await hashPassword(String(body.newPassword));
  }

  if (name !== user.name) {
    db.prepare("UPDATE users SET name = ?, updated_at = datetime('now') WHERE id = ?").run(name, user.id);
    // Jurnalda foydalanuvchi ismi bilan yoziladi: ism almashgani ham iz qoldirsin
    audit(user, 'update', 'user', user.id, `Ismini o‘zgartirdi: ${name}`);
  }
  if (newHash) {
    db.prepare("UPDATE users SET password_hash = ?, is_demo = 0, must_change_password = 0, updated_at = datetime('now') WHERE id = ?").run(newHash, user.id);
    deleteUserSessions(user.id, await currentToken());
    audit({ name }, 'password', 'user', user.id, 'Parolini o‘zgartirdi');
  }
  return { ok: true };
}, { duringSetup: true });
