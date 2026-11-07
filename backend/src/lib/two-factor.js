// Ikki bosqichli tasdiq: yoqish, kirishda tekshirish, zaxira kodlar, tiklash.
import qrcode from 'qrcode-generator';
import { getDb } from './db';
import { base32Encode, hashRecoveryCode, matchCode, newRecoveryCode, newSecret, openSecret, otpauthUri, sealSecret } from './totp';

const RECOVERY_COUNT = 10;

function qrDataUrl(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 5, margin: 12, scalable: true });
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/** Yoqishni boshlaydi: yangi kalit tasdiqlanmaguncha kirishga ta'sir qilmaydi */
export function startSetup(userId, phone) {
  const secret = newSecret();
  getDb().prepare('UPDATE users SET totp_secret = ?, totp_enabled = 0, totp_last_step = 0 WHERE id = ?').run(sealSecret(secret), userId);
  return { secret: base32Encode(secret), qr: qrDataUrl(otpauthUri(secret, `+${phone}`)) };
}

export function replaceRecoveryCodes(userId) {
  const db = getDb();
  const codes = Array.from({ length: RECOVERY_COUNT }, newRecoveryCode);
  db.transaction(() => {
    db.prepare('DELETE FROM recovery_codes WHERE user_id = ?').run(userId);
    const ins = db.prepare('INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?)');
    codes.forEach((c) => ins.run(userId, hashRecoveryCode(c)));
  })();
  return codes;
}

/** Bir vaqtda kelgan ikkita so'rov bitta kodni ikki marta ishlata olmaydi: yozuv shart bilan yangilanadi */
function acceptTotp(userId, code, { enabled }) {
  const db = getDb();
  const row = db.prepare('SELECT totp_secret, totp_last_step FROM users WHERE id = ? AND totp_enabled = ?').get(userId, enabled ? 1 : 0);
  if (!row?.totp_secret) return false;
  const step = matchCode(openSecret(row.totp_secret), code, row.totp_last_step);
  if (step === null) return false;
  return db.prepare('UPDATE users SET totp_last_step = ? WHERE id = ? AND totp_last_step < ?').run(step, userId, step).changes === 1;
}

/** Ilovadagi birinchi kod to'g'ri bo'lsa yoqadi va zaxira kodlarni qaytaradi */
export function confirmSetup(userId, code) {
  if (!acceptTotp(userId, code, { enabled: false })) return null;
  getDb().prepare('UPDATE users SET totp_enabled = 1 WHERE id = ?').run(userId);
  return replaceRecoveryCodes(userId);
}

export const verifyAppCode = (userId, code) => acceptTotp(userId, code, { enabled: true });

/** Kirishda: 'app', 'recovery' yoki null */
export function verifyLoginCode(userId, code) {
  const value = String(code ?? '').trim();
  if (/^\d{6}$/.test(value)) return verifyAppCode(userId, value) ? 'app' : null;
  const used = getDb().prepare('DELETE FROM recovery_codes WHERE user_id = ? AND code_hash = ?').run(userId, hashRecoveryCode(value));
  return used.changes === 1 ? 'recovery' : null;
}

export const recoveryLeft = (userId) => getDb().prepare('SELECT COUNT(*) c FROM recovery_codes WHERE user_id = ?').get(userId).c;

/** O'chiradi: keyingi kirishda foydalanuvchi qaytadan yoqadi. Sessiya va qurilmalarni chaqiruvchi yopadi */
export function resetTwoFactor(userId) {
  const db = getDb();
  db.transaction(() => {
    db.prepare('UPDATE users SET totp_secret = NULL, totp_enabled = 0, totp_last_step = 0 WHERE id = ?').run(userId);
    db.prepare('DELETE FROM recovery_codes WHERE user_id = ?').run(userId);
  })();
}
