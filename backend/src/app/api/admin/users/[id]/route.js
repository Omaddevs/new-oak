import { audit } from '@/lib/audit';
import { currentToken, deleteUserSessions } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson, str } from '@/lib/http';
import { hashPassword, normalizePhone, passwordProblem } from '@/lib/password';
import { ADMIN_ROLES, ROLES, canManageRole } from '@/lib/roles';

const find = (id) => getDb().prepare('SELECT * FROM users WHERE id = ?').get(id) ?? fail(404, 'Foydalanuvçi topilmadi');

const otherActive = (id, roles) => getDb()
  .prepare(`SELECT COUNT(*) c FROM users WHERE role IN (${roles.map(() => '?').join(',')}) AND active = 1 AND id != ?`).get(...roles, id).c;
const otherActiveAdmins = (id) => otherActive(id, ADMIN_ROLES);
const otherActiveSuper = (id) => otherActive(id, ['superadmin']);

/** Super administratorni (va unga ko'tarishni) faqat Super administrator boshqaradi: oddiy administrator korrupsiya bo'limiga yo'l ochib ololmasin */
function guardSuper(user, row, nextRole) {
  if (!canManageRole(user, row.role) || (nextRole && !canManageRole(user, nextRole))) {
    fail(403, 'Super administrator huquqlarini faqat Super administrator özgartira oladi');
  }
}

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
  guardSuper(user, row, ROLES[role] ? role : null);
  const problem = body.password ? passwordProblem(body.password, phone) : null;
  if (problem) errors.password = true;
  if (Object.keys(errors).length) {
    fail(400, problem && Object.keys(errors).length === 1 ? problem : 'Belgilangan maydonlarni töldiring', errors);
  }

  const db = getDb();
  if (db.prepare('SELECT 1 FROM users WHERE phone = ? AND id != ?').get(phone, row.id)) fail(409, 'Bu raqam boşqa foydalanuvçida bor', { phone: true });
  // Tizim administratorsiz qolmasin, o'zini ham bloklab bo'lmaydi
  const losesAdmin = ADMIN_ROLES.includes(row.role) && row.active && (!ADMIN_ROLES.includes(role) || !active);
  if (losesAdmin && !otherActiveAdmins(row.id)) fail(400, 'Kamida bitta faol administrator qolişi kerak');
  // Korrupsiya xabarlari egasiz qolmasin: ularni faqat Super administrator o'qiy oladi
  const losesSuper = row.role === 'superadmin' && row.active && (role !== 'superadmin' || !active);
  if (losesSuper && !otherActiveSuper(row.id)) fail(400, 'Kamida bitta faol Super administrator qolişi kerak: korrupsiya xabarlarini faqat u köra oladi');
  if (row.id === user.id && !active) fail(400, 'Özingizni bloklay olmaysiz');

  db.prepare("UPDATE users SET phone = ?, name = ?, role = ?, active = ?, updated_at = datetime('now') WHERE id = ?")
    .run(phone, name, role, active, row.id);
  if (body.password) {
    db.prepare('UPDATE users SET password_hash = ?, is_demo = 0 WHERE id = ?').run(await hashPassword(String(body.password)), row.id);
  }
  // Blok, rol yoki parol o'zgarsa — boshqa qurilmalardagi sessiyalar yopiladi (o'zining joriy sessiyasi qoladi)
  if (body.password || !active || role !== row.role) deleteUserSessions(row.id, row.id === user.id ? await currentToken() : undefined);
  audit(user, 'update', 'user', row.id, `${name} (${ROLES[role].label}${active ? '' : ', bloklangan'})${body.password ? ', parol almaştirildi' : ''}`);
  return { ok: true };
});

export const DELETE = adminRoute('users', async ({ user, params }) => {
  const row = find(params.id);
  if (row.id === user.id) fail(400, 'Özingizni öçira olmaysiz');
  guardSuper(user, row);
  if (ADMIN_ROLES.includes(row.role) && row.active && !otherActiveAdmins(row.id)) fail(400, 'Kamida bitta faol administrator qolişi kerak');
  if (row.role === 'superadmin' && row.active && !otherActiveSuper(row.id)) fail(400, 'Kamida bitta faol Super administrator qolişi kerak');
  getDb().prepare('DELETE FROM users WHERE id = ?').run(row.id);
  audit(user, 'delete', 'user', row.id, row.name);
  return { ok: true };
});
