// Korrupsiya xabarlari uchun kriptografiya. next/* va bazaga bog'liq emas: migratsiya va skriptlar ham ishlatadi.
//
// - Xabar mazmuni, ism-familiya, aloqa ma'lumotlari, fayl nomlari va xodim izohlari AES-256-GCM bilan shifrlanadi.
//   Baza yoki uning zaxira nusxasi sizib chiqsa ham kalitsiz o'qib bo'lmaydi.
// - Kalit: CORRUPTION_KEY (tavsiya etiladi, bazadan alohida saqlanadi) yoki TOTP_KEY dan HKDF orqali hosil qilinadi.
// - Har bir shifrlangan qiymatda kalit belgisi (kid) bor: kalit almashtirilsa, jim buzilish o'rniga aniq xato chiqadi.
// - Kuzatuv kodi bazada faqat HMAC ko'rinishida: kodni hech kim, OAK xodimlari ham, tiklay olmaydi.
// - Voqealar jurnali HMAC zanjiri: bitta yozuvni o'zgartirish yoki o'chirish keyingi barcha yozuvlarni buzadi.
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomInt, timingSafeEqual, randomBytes } from 'node:crypto';

let cached = null;

function masterKey() {
  const own = process.env.CORRUPTION_KEY ?? '';
  if (own.length >= 32) return { raw: own, label: 'own' };
  const totp = process.env.TOTP_KEY ?? '';
  if (totp.length >= 32) return { raw: totp, label: 'totp' };
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CORRUPTION_KEY (yoki TOTP_KEY) berilmagan yoki 32 belgidan qisqa (.env.example)');
  }
  return { raw: 'oak-dev-corruption-key', label: 'dev' };
}

function keys() {
  const { raw, label } = masterKey();
  if (cached?.raw === raw) return cached;
  const ikm = createHash('sha256').update(raw).digest();
  const derive = (info) => Buffer.from(hkdfSync('sha256', ikm, Buffer.from('oak-corruption-v1'), Buffer.from(info), 32));
  cached = {
    raw,
    label,
    data: derive('data'),
    files: derive('files'),
    track: derive('track'),
    chain: derive('chain'),
    limit: derive('limit'),
    kid: createHash('sha256').update(derive('kid')).digest('hex').slice(0, 8),
  };
  return cached;
}

const b64 = (b) => b.toString('base64url');
const unb64 = (s) => Buffer.from(s, 'base64url');

/** Kalit qayerdan olinayotgani (panelda ogohlantirish uchun) */
export const keySource = () => keys().label;

/* ---------- Matn va JSON ---------- */
/** aad — qiymat qaysi yozuvga tegishli (masalan "report:K-2026-ABCDEF"): shifrlangan bloklarni boshqa yozuvga ko'chirib bo'lmaydi */
export function seal(value, aad) {
  const k = keys();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', k.data, iv);
  cipher.setAAD(Buffer.from(String(aad)));
  const data = Buffer.concat([cipher.update(Buffer.from(JSON.stringify(value), 'utf8')), cipher.final()]);
  return ['v1', k.kid, b64(iv), b64(cipher.getAuthTag()), b64(data)].join('.');
}

export function open(sealed, aad) {
  const [v, kid, iv, tag, data] = String(sealed).split('.');
  if (v !== 'v1') throw new Error('Noma’lum shifr formati');
  const k = keys();
  if (kid !== k.kid) throw new Error('Shifrlash kaliti özgargan: CORRUPTION_KEY / TOTP_KEY avvalgi qiymatini qaytaring');
  const decipher = createDecipheriv('aes-256-gcm', k.data, unb64(iv));
  decipher.setAAD(Buffer.from(String(aad)));
  decipher.setAuthTag(unb64(tag));
  return JSON.parse(Buffer.concat([decipher.update(unb64(data)), decipher.final()]).toString('utf8'));
}

/* ---------- Fayllar: [kid 4 bayt][iv 12][tag 16][shifrlangan ma'lumot] ---------- */
export function sealFile(buf, aad) {
  const k = keys();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', k.files, iv);
  cipher.setAAD(Buffer.from(String(aad)));
  const data = Buffer.concat([cipher.update(buf), cipher.final()]);
  return Buffer.concat([Buffer.from(k.kid, 'hex'), iv, cipher.getAuthTag(), data]);
}

export function openFile(buf, aad) {
  const k = keys();
  if (buf.subarray(0, 4).toString('hex') !== k.kid) throw new Error('Shifrlash kaliti özgargan');
  const decipher = createDecipheriv('aes-256-gcm', k.files, buf.subarray(4, 16));
  decipher.setAAD(Buffer.from(String(aad)));
  decipher.setAuthTag(buf.subarray(16, 32));
  return Buffer.concat([decipher.update(buf.subarray(32)), decipher.final()]);
}

/* ---------- Xabar raqami va maxfiy kuzatuv kodi ---------- */
// Adashtiradigan belgilarsiz: 0/O, 1/I/L
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const pick = (n) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

/** K-2026-MGWVCX */
export const newRef = (year = new Date().getUTCFullYear()) => `K-${year}-${pick(6)}`;

/** J2EN-5B6X-EWGC-PPET: 16 belgi, ~79 bit — taxmin qilib topib bo'lmaydi */
export const newTrackingCode = () => [pick(4), pick(4), pick(4), pick(4)].join('-');

export const normalizeRef = (v) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20);
export const normalizeCode = (v) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 32);

export const hashTrackingCode = (ref, code) => createHmac('sha256', keys().track).update(`${ref}|${normalizeCode(code)}`).digest('hex');

export function checkTrackingCode(ref, code, stored) {
  const a = Buffer.from(hashTrackingCode(ref, code), 'hex');
  const b = Buffer.from(String(stored), 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

/* ---------- Voqealar zanjiri ---------- */
export const GENESIS = '0'.repeat(64);

export function chainHash(prev, e) {
  return createHmac('sha256', keys().chain)
    .update([prev, e.report_id, e.kind, e.actor ?? '', e.user_id ?? '', e.public ? 1 : 0, e.data ?? '', e.created_at].join('|'))
    .digest('hex');
}

/** Imzo (masalan, e-mail tasdiqlangani haqidagi token uchun): scope har xil maqsadlarni ajratadi */
export const macHex = (scope, value) => createHmac('sha256', keys().track).update(`mac:${scope}|${value}`).digest('hex');

export function macEqual(a, b) {
  const x = Buffer.from(String(a), 'hex');
  const y = Buffer.from(String(b), 'hex');
  return x.length === 32 && x.length === y.length && timingSafeEqual(x, y);
}

/** So'rovlar cheklovi kaliti: IP manzil bazaga ochiq holda yozilmaydi */
export const limitKey = (scope, value) => `${scope}:${createHmac('sha256', keys().limit).update(String(value)).digest('hex').slice(0, 32)}`;
