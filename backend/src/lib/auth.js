// Sessiyalar: tasodifiy token cookie'da, bazada faqat uning SHA-256 xeshi.
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { getDb } from './db';

export const SESSION_COOKIE = 'oak_admin';
const SESSION_DAYS = 7;

const sha = (t) => createHash('sha256').update(t).digest('hex');

export function createSession(userId) {
  const db = getDb();
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  db.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(sha(token), userId, expires.toISOString().slice(0, 19).replace('T', ' '));
  return { token, expires };
}

export function deleteSession(token) {
  if (token) getDb().prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha(token));
}

/** Parol o'zgarganda yoki foydalanuvchi bloklanganda boshqa qurilmalardan chiqarish */
export function deleteUserSessions(userId, exceptToken) {
  getDb().prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?')
    .run(userId, exceptToken ? sha(exceptToken) : '');
}

export async function currentToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export async function getCurrentUser() {
  const token = await currentToken();
  if (!token) return null;
  return getDb().prepare(`
    SELECT u.id, u.phone, u.name, u.role, u.is_demo AS isDemo
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND u.active = 1
  `).get(sha(token)) ?? null;
}

/** So'rov HTTPS orqali kelganda cookie Secure bo'ladi */
export function sessionCookie(req, value, expires) {
  const proto = req.headers.get('x-forwarded-proto') ?? new URL(req.url).protocol.replace(':', '');
  return {
    name: SESSION_COOKIE,
    value,
    httpOnly: true,
    sameSite: 'lax',
    secure: proto === 'https',
    path: '/',
    expires,
  };
}
