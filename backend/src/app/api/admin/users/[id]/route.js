import { audit } from '@/lib/audit';
import { currentToken, deleteUserSessions } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson, str } from '@/lib/http';
import { hashPassword, normalizePhone, passwordProblem } from '@/lib/password';
import { ROLES } from '@/lib/roles';

const find = (id) => getDb().prepare('SELECT * FROM users WHERE id = ?').get(id) ?? fail(404, 'Foydalanuvchi topilmadi');

const otherActiveAdmins = (id) => getDb()
  .prepare("SELECT COUNT(*) c FROM users WHERE role = 'admin' AND active = 1 AND id != ?").get(id).c;

export const PUT = adminRoute('users', async ({ req, user, params }) => {
  const row = find(params.id);
  const body = await readJson(req, 8192);
  const phone = normalizePhone(body.phone);
  const name = str(body.name, 120);
  const role = body.role;
  const active = body.active ? 1 : 0;
  const errors = {};
  if (phone.length < 9 || phone.length > 15) errors.phone = true;
  if (name.length < 2) errors.name = true;
  if (!ROLES[role]) errors.role = true;
  const problem = body.password ? passwordProblem(body.password, phone) : null;
  if (problem) errors.password = true;
  if (Object.keys(errors).length) {
    fail(400, problem && Object.keys(errors).length === 1 ? problem : 'Belgilangan maydonlarni to‘ldiring', errors);
  }

  const db = getDb();
  if (db.prepare('SELECT 1 FROM users WHERE phone = ? AND id != ?').get(phone, row.id)) fail(409, 'Bu raqam boshqa foydalanuvchida bor', { phone: true });
  // Tizim administratorsiz qolmasin, o'zini ham bloklab bo'lmaydi
  const losesAdmin = row.role === 'admin' && row.active && (role !== 'admin' || !active);
  if (losesAdmin && !otherActiveAdmins(row.id)) fail(400, 'Kamida bitta faol administrator qolishi kerak');
  if (row.id === user.id && !active) fail(400, 'O‘zingizni bloklay olmaysiz');

  db.prepare("UPDATE users SET phone = ?, name = ?, role = ?, active = ?, updated_at = datetime('now') WHERE id = ?")
    .run(phone, name, role, active, row.id);
  if (body.password) {
    db.prepare('UPDATE users SET password_hash = ?, is_demo = 0 WHERE id = ?').run(await hashPassword(String(body.password)), row.id);
  }
  // Blok, rol yoki parol o'zgarsa — boshqa qurilmalardagi sessiyalar yopiladi (o'zining joriy sessiyasi qoladi)
  if (body.password || !active || role !== row.role) deleteUserSessions(row.id, row.id === user.id ? await currentToken() : undefined);
  audit(user, 'update', 'user', row.id, `${name} (${ROLES[role].label}${active ? '' : ', bloklangan'})${body.password ? ', parol almashtirildi' : ''}`);
  return { ok: true };
});

export const DELETE = adminRoute('users', async ({ user, params }) => {
  const row = find(params.id);
  if (row.id === user.id) fail(400, 'O‘zingizni o‘chira olmaysiz');
  if (row.role === 'admin' && row.active && !otherActiveAdmins(row.id)) fail(400, 'Kamida bitta faol administrator qolishi kerak');
  getDb().prepare('DELETE FROM users WHERE id = ?').run(row.id);
  audit(user, 'delete', 'user', row.id, row.name);
  return { ok: true };
});
