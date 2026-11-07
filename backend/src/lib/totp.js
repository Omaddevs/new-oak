// Ikki bosqichli tasdiq kodlari (RFC 6238: SHA-1, 30 soniya, 6 raqam). Bu fayl next/* ga bog'liq emas.
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

const STEP_SECONDS = 30;
const DIGITS = 6;
const WINDOW = 1; // Telefon soati oldin yoki keyin bir qadam farq qilishi mumkin
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buf) {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
    value &= (1 << bits) - 1;
  }
  if (bits) out += BASE32[(value << (5 - bits)) & 31];
  return out;
}

export const newSecret = () => randomBytes(20);

export function codeAt(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = createHmac('sha1', secret).update(counter).digest();
  const offset = mac[mac.length - 1] & 15;
  const number = mac.readUInt32BE(offset) & 0x7fffffff;
  return String(number % 10 ** DIGITS).padStart(DIGITS, '0');
}

export const currentStep = (now = Date.now()) => Math.floor(now / 1000 / STEP_SECONDS);

/** Kod to'g'ri bo'lsa uning qadami, aks holda null. Avval ishlatilgan qadam (lastStep va undan oldingi) qabul qilinmaydi */
export function matchCode(secret, code, lastStep = 0) {
  const input = Buffer.from(String(code ?? ''));
  if (input.length !== DIGITS) return null;
  const now = currentStep();
  let found = null;
  for (let step = now - WINDOW; step <= now + WINDOW; step += 1) {
    if (timingSafeEqual(Buffer.from(codeAt(secret, step)), input) && step > lastStep && found === null) found = step;
  }
  return found;
}

export const otpauthUri = (secret, account) => `otpauth://totp/${encodeURIComponent(`OAK panel:${account}`)}?secret=${base32Encode(secret)}&issuer=${encodeURIComponent('OAK panel')}&algorithm=SHA1&digits=${DIGITS}&period=${STEP_SECONDS}`;

/* ---------- Bazadagi kalitni shifrlash: baza yoki uning nusxasi sizsa ham kod yasab bo'lmasin ---------- */
function encryptionKey() {
  const raw = process.env.TOTP_KEY ?? '';
  if (raw.length >= 32) return createHash('sha256').update(raw).digest();
  if (process.env.NODE_ENV === 'production') throw new Error('TOTP_KEY berilmagan yoki 32 belgidan qisqa (.env.example)');
  return createHash('sha256').update('oak-dev-totp-key').digest();
}

export function sealSecret(secret) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const data = Buffer.concat([cipher.update(secret), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString('base64')).join('.');
}

export function openSecret(sealed) {
  const [iv, tag, data] = String(sealed).split('.').map((s) => Buffer.from(s, 'base64'));
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}

/* ---------- Zaxira kodlar: bir martalik, bazada faqat xeshi ---------- */
const RECOVERY_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // Adashtiradigan belgilarsiz: 0/O, 1/I/L
export const newRecoveryCode = () => {
  const part = () => Array.from({ length: 5 }, () => RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)]).join('');
  return `${part()}-${part()}`;
};
export const hashRecoveryCode = (code) => createHash('sha256').update(String(code).toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('hex');
