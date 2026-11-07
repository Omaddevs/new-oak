// Sessiyalar: tasodifiy token cookie'da, bazada faqat uning SHA-256 xeshi.
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { getDb } from './db';
import { secureCookie } from './request-info';

export const SESSION_COOKIE = 'oak_admin';
const SESSION_HOURS = 12; // Kirishdan keyin eng ko'pi bilan
const IDLE_MINUTES = 120; // Harakatsizlikdan keyin
export const DEVICE_COOKIE = 'oak_device';
const DEVICE_PATH = '/api/admin/auth/login'; // Boshqa so'rovlarga yuborilmaydi
const DEVICE_DAYS = 30;

const sha = (t) => createHash('sha256').update(t).digest('hex');

/** Demo akkaunt faqat ishlab chiqishda: production'da u bilan kirib ham, sessiyasi bilan ishlab ham bo'lmaydi */
export const demoAllowed = () => process.env.NODE_ENV !== 'production';

const sqlTime = (date) => date.toISOString().slice(0, 19).replace('T', ' ');

/** Production'da panelga ikki bosqichli tasdiqsiz kirilmaydi. REQUIRE_2FA=0 — faqat yopiq sinov serveri uchun */
export const twoFactorRequired = () => process.env.NODE_ENV === 'production' && process.env.REQUIRE_2FA !== '0';

export function createSession(userId) {
  const db = getDb();
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_HOURS * 3600000);
  db.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at, last_seen_at) VALUES (?, ?, ?, datetime('now'))")
    .run(sha(token), userId, sqlTime(expires));
  return { token, expires };
}

/** Ishonchli qurilma xeshi, agar cookie shu raqamga tegishli bo'lsa. Tizimga kirgizmaydi: faqat akkauntga qarshi umumiy limitdan ajratadi */
export function trustedDevice(token, phone) {
  if (!token) return null;
  const hash = sha(token);
  const row = getDb().prepare(`SELECT 1 FROM login_devices d JOIN users u ON u.id = d.user_id
    WHERE d.token_hash = ? AND u.phone = ? AND d.expires_at > datetime('now')`).get(hash, phone);
  return row ? hash : null;
}

/** Muvaffaqiyatli kirishdan keyin qurilmani eslab qoladi: begona xato urinishlar egasini panelga kirishdan to'smasin */
export function rememberDevice(req, userId, oldToken) {
  const db = getDb();
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + DEVICE_DAYS * 86400000);
  db.prepare("DELETE FROM login_devices WHERE expires_at < datetime('now')").run();
  if (oldToken) db.prepare('DELETE FROM login_devices WHERE token_hash = ?').run(sha(oldToken));
  db.prepare('INSERT INTO login_devices (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(sha(token), userId, sqlTime(expires));
  return { name: DEVICE_COOKIE, value: token, httpOnly: true, sameSite: 'strict', secure: secureCookie(req), path: DEVICE_PATH, expires };
}

export function deleteSession(token) {
  if (token) getDb().prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha(token));
}

/** Parol o'zgarganda yoki foydalanuvchi bloklanganda boshqa qurilmalardan chiqarish */
export function deleteUserSessions(userId, exceptToken) {
  getDb().prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?')
    .run(userId, exceptToken ? sha(exceptToken) : '');
  getDb().prepare('DELETE FROM login_devices WHERE user_id = ?').run(userId);
}

export async function currentToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export async function getCurrentUser() {
  const token = await currentToken();
  if (!token) return null;
  const db = getDb();
  const hash = sha(token);
  const user = db.prepare(`
    SELECT u.id, u.phone, u.name, u.role, u.is_demo AS isDemo, u.must_change_password AS mustChangePassword, u.totp_enabled AS totpEnabled
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND u.active = 1
      AND s.created_at > datetime('now', '-${SESSION_HOURS} hours')
      AND COALESCE(s.last_seen_at, s.created_at) > datetime('now', '-${IDLE_MINUTES} minutes')
      AND (u.is_demo = 0 OR ? = 1)
  `).get(hash, demoAllowed() ? 1 : 0);
  if (!user) return null;
  // Har so'rovda diskka yozmaslik uchun: daqiqada ko'pi bilan bir marta
  db.prepare(`UPDATE sessions SET last_seen_at = datetime('now')
    WHERE token_hash = ? AND COALESCE(last_seen_at, created_at) < datetime('now', '-1 minute')`).run(hash);
  return { ...user, mustSetupTwoFactor: twoFactorRequired() && !user.totpEnabled && !user.isDemo };
}

export function sessionCookie(req, value, expires) {
  return {
    name: SESSION_COOKIE,
    value,
    httpOnly: true,
    sameSite: 'strict',
    secure: secureCookie(req),
    path: '/',
    expires,
  };
}
