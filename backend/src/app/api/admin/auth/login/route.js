import { NextResponse } from 'next/server';
import { audit } from '@/lib/audit';
import { createSession, sessionCookie } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { assertSameOrigin, clearLimit, clientKey, fail, limited, readJson, route } from '@/lib/http';
import { hashPassword, normalizePhone, verifyPassword } from '@/lib/password';

const MAX_FAILS = 5;
const WINDOW = 15 * 60 * 1000;

// Foydalanuvchi topilmasa ham parol tekshiriladi: javob vaqti raqam mavjudligini oshkor qilmasin
let dummyHash;

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const { phone: rawPhone, password } = await readJson(req, 4096);
  const phone = normalizePhone(rawPhone);
  if (!phone || typeof password !== 'string' || !password) fail(400, 'Telefon raqam va parolni kiriting');

  const key = `login:${clientKey(req)}:${phone}`;
  if (limited(key, MAX_FAILS, WINDOW, { peek: true })) {
    fail(429, 'Urinishlar soni oshib ketdi. 15 daqiqadan keyin qayta urinib ko‘ring.');
  }

  const db = getDb();
  const user = db.prepare('SELECT id, name, password_hash, active FROM users WHERE phone = ?').get(phone);
  dummyHash ??= await hashPassword('oak-dummy-password');
  const valid = await verifyPassword(password, user?.password_hash ?? dummyHash);

  if (!user || !valid || !user.active) {
    limited(key, MAX_FAILS, WINDOW);
    fail(401, 'Telefon raqam yoki parol noto‘g‘ri');
  }

  clearLimit(key);
  db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);
  audit(user, 'login', 'session', user.id, 'Tizimga kirdi');

  const { token, expires } = createSession(user.id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie(req, token, expires));
  return res;
});
