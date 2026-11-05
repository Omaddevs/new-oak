import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson, str } from '@/lib/http';
import { hashPassword, normalizePhone } from '@/lib/password';
import { ROLES } from '@/lib/roles';

export const GET = adminRoute('users', async () => ({
  items: getDb().prepare('SELECT id, phone, name, role, active, is_demo, last_login_at, created_at FROM users ORDER BY id').all(),
}));

export const POST = adminRoute('users', async ({ req, user }) => {
  const body = await readJson(req, 8192);
  const phone = normalizePhone(body.phone);
  const name = str(body.name, 120);
  const errors = {};
  if (phone.length < 9 || phone.length > 15) errors.phone = true;
  if (name.length < 2) errors.name = true;
  if (!ROLES[body.role]) errors.role = true;
  if (String(body.password ?? '').length < 8) errors.password = true;
  if (Object.keys(errors).length) {
    fail(400, errors.password && Object.keys(errors).length === 1 ? 'Parol kamida 8 belgidan iborat bo‘lsin' : 'Belgilangan maydonlarni to‘ldiring', errors);
  }
  const db = getDb();
  if (db.prepare('SELECT 1 FROM users WHERE phone = ?').get(phone)) fail(409, 'Bu raqam allaqachon ro‘yxatdan o‘tgan', { phone: true });
  const { lastInsertRowid: id } = db.prepare('INSERT INTO users (phone, name, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(phone, name, await hashPassword(String(body.password)), body.role);
  audit(user, 'create', 'user', id, `${name} (${ROLES[body.role].label})`);
  return { ok: true, id: Number(id) };
});
