// Parollar: scrypt + tasodifiy salt. Bu fayl next/* ga bog'liq emas (seed skripti ham ishlatadi).
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb);
const KEY = 64;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEY);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export async function verifyPassword(password, stored) {
  const [, salt, hash] = String(stored).split('$');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64');
  const actual = await scrypt(String(password), Buffer.from(salt, 'base64'), expected.length);
  return timingSafeEqual(actual, expected);
}

/** "+999 877353636" -> "999877353636" */
export const normalizePhone = (v) => String(v ?? '').replace(/\D/g, '');

/** "999877353636" -> "+999 877353636" */
export const formatPhone = (digits) => {
  const d = normalizePhone(digits);
  return d.length > 3 ? `+${d.slice(0, 3)} ${d.slice(3)}` : d ? `+${d}` : '';
};
