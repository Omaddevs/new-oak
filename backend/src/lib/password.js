// Parollar: scrypt (OWASP tavsiyasi: N=2^17, r=8, p=1) + tasodifiy salt. Bu fayl next/* ga bog'liq emas (seed skripti ham ishlatadi).
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb);
const KEY = 64;
const COST = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
const PREFIX = `scrypt2$${COST.N}$${COST.r}$${COST.p}$`;
// Eski format ("scrypt$salt$hash"): Node standart parametrlari. Kirishda yangisiga o'tkaziladi
const LEGACY_COST = { N: 2 ** 14, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEY, COST);
  return `${PREFIX}${salt.toString('base64')}$${hash.toString('base64')}`;
}

export async function verifyPassword(password, stored) {
  const parts = String(stored).split('$');
  const modern = parts[0] === 'scrypt2' && parts.length === 6;
  const [salt, hash] = modern ? parts.slice(4) : parts.slice(1);
  if (!salt || !hash) return false;
  const cost = modern
    ? { N: Number(parts[1]), r: Number(parts[2]), p: Number(parts[3]), maxmem: COST.maxmem }
    : LEGACY_COST;
  const expected = Buffer.from(hash, 'base64');
  const actual = await scrypt(String(password), Buffer.from(salt, 'base64'), expected.length, cost);
  return timingSafeEqual(actual, expected);
}

/** Xesh eski parametrlar bilan yaratilganmi */
export const needsRehash = (stored) => !String(stored).startsWith(PREFIX);

const MIN_LENGTH = 12;
const MAX_LENGTH = 128;
const COMMON = ['password', 'parol', 'qwerty', '123456', '111111', 'admin123'];

/** Parol talablari. Muammo bo'lsa — foydalanuvchiga xabar, aks holda null */
export function passwordProblem(password, phone = '') {
  const p = String(password ?? '');
  if (p.length < MIN_LENGTH) return `Parol kamida ${MIN_LENGTH} belgidan iborat bo‘lsin`;
  if (p.length > MAX_LENGTH) return `Parol ${MAX_LENGTH} belgidan oshmasin`;
  if (!/\p{L}/u.test(p) || !/\d/.test(p)) return 'Parolda harf ham, raqam ham bo‘lsin';
  const low = p.toLowerCase();
  if (COMMON.some((c) => low.includes(c))) return 'Bu parolni taxmin qilish oson, boshqasini tanlang';
  const digits = normalizePhone(phone);
  if (digits.length >= 7 && p.replace(/\D/g, '').includes(digits.slice(-7))) return 'Parolda telefon raqam bo‘lmasin';
  return null;
}

/** "+999 877353636" -> "999877353636" */
export const normalizePhone = (v) => String(v ?? '').replace(/\D/g, '');

/** "999877353636" -> "+999 877353636" */
export const formatPhone = (digits) => {
  const d = normalizePhone(digits);
  return d.length > 3 ? `+${d.slice(0, 3)} ${d.slice(3)}` : d ? `+${d}` : '';
};
