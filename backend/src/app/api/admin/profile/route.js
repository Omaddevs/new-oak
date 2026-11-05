import { audit } from '@/lib/audit';
import { currentToken, deleteUserSessions } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson, str } from '@/lib/http';
import { hashPassword, verifyPassword } from '@/lib/password';

/** O'z profilini o'zgartirish: ism va/yoki parol (joriy parol talab qilinadi) */
export const PATCH = adminRoute(null, async ({ req, user }) => {
  const body = await readJson(req, 8192);
  const db = getDb();

  const name = str(body.name, 120);
  if (name.length < 2) fail(400, 'Ismni kiriting', { name: true });
  db.prepare("UPDATE users SET name = ?, updated_at = datetime('now') WHERE id = ?").run(name, user.id);

  if (body.newPassword) {
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
    if (!(await verifyPassword(String(body.currentPassword ?? ''), row.password_hash))) {
      fail(400, 'Joriy parol noto‘g‘ri', { currentPassword: true });
    }
    if (String(body.newPassword).length < 8) fail(400, 'Yangi parol kamida 8 belgidan iborat bo‘lsin', { newPassword: true });
    db.prepare("UPDATE users SET password_hash = ?, is_demo = 0, updated_at = datetime('now') WHERE id = ?")
      .run(await hashPassword(String(body.newPassword)), user.id);
    deleteUserSessions(user.id, await currentToken());
    audit(user, 'password', 'user', user.id, 'Parolini o‘zgartirdi');
  }
  return { ok: true };
});
