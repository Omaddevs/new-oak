// Ekspert arizasi: e-mail manzilini tasdiqlash (texnik topshiriq: "E-mail manzili tasdiqlanishi").
//
// 1) Ariza beruvchi manzilini kiritadi → 6 xonali kod xatda yuboriladi (10 daqiqa, 5 ta urinish).
// 2) Kod to'g'ri bo'lsa, imzolangan token qaytadi: ariza yuborilganda shu manzilga tegishli ekani tekshiriladi.
//    Token bazada saqlanmaydi (HMAC), 24 soat amal qiladi: anketani to'ldirishga yetarli vaqt.
//
// Poçta sozlanmagan bo'lsa: production'da tasdiqlash talab qilinmaydi (ariza qabul qilinadi, panelda
// "tasdiqlanmagan" deb ko'rinadi); dev rejimda kod javobda qaytadi va konsolga yoziladi.
import { randomInt } from 'node:crypto';
import { getDb } from './db';
import { hashTrackingCode, macEqual, macHex } from './corruption-crypto';
import { isConfigured, mailRow, sendMail } from './mail';

const CODE_TTL = 10 * 60 * 1000;
const RESEND_AFTER = 60 * 1000;
const MAX_ATTEMPTS = 5;
const TOKEN_TTL = 24 * 60 * 60 * 1000;

const isDev = () => process.env.NODE_ENV !== 'production';
const codeHash = (email, code) => hashTrackingCode(`EV:${email}`, code);

/** Saytda tasdiqlash ishlaydimi (poçta sozlangan yoki dev rejim) */
export const verificationEnabled = () => isConfigured(mailRow()) || isDev();

export const tokenFor = (email, exp = Date.now() + TOKEN_TTL) => `${exp}.${macHex('expert-email', `${email.toLowerCase()}|${exp}`)}`;

/** Token shu manzil uchun berilgan va muddati o'tmaganmi */
export function checkToken(email, token) {
  const m = String(token ?? '').match(/^(\d{13})\.([0-9a-f]{64})$/);
  if (!m || Number(m[1]) < Date.now()) return false;
  return macEqual(m[2], macHex('expert-email', `${String(email).toLowerCase()}|${m[1]}`));
}

function codeEmail(code) {
  const subject = `Tasdiqlaş kodi: ${code} — Ilmiy ekspertlar reyestri`;
  const text = `Ilmiy ekspertlar milliy reyestriga ariza uçun e-mail manzilingizni tasdiqlaş kodi: ${code}\n\n`
    + 'Kod 10 daqiqa amal qiladi. Agar siz ariza töldirmayotgan bölsangiz, bu xatga e’tibor bermang.';
  const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px 12px;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#2a3140">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#0b4ea2;padding:18px 24px;color:#fff;font-size:17px;font-weight:bold">Oliy attestatsiya komissiyasi</td></tr>
<tr><td style="padding:24px">
<p style="margin:0 0 14px;line-height:1.6">Ilmiy ekspertlar milliy reyestriga ariza uçun e-mail manzilingizni tasdiqlaş kodi:</p>
<p style="margin:0 0 18px;font-size:32px;font-weight:bold;letter-spacing:8px;color:#0b4ea2;font-family:Consolas,monospace">${code}</p>
<p style="margin:0;color:#6b7486;font-size:13px;line-height:1.5">Kod 10 daqiqa amal qiladi. Agar siz ariza töldirmayotgan bölsangiz, bu xatga e’tibor bermang.</p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}

/** Kod yuborish. Natija: { ok, devCode? } yoki { error: 'wait', retryIn } */
export async function sendCode(email) {
  const db = getDb();
  const now = Date.now();
  const row = db.prepare('SELECT sent_at FROM expert_email_codes WHERE email = ?').get(email);
  if (row && now - row.sent_at < RESEND_AFTER) return { error: 'wait', retryIn: Math.ceil((RESEND_AFTER - (now - row.sent_at)) / 1000) };

  const code = String(randomInt(0, 1e6)).padStart(6, '0');
  db.prepare(`INSERT INTO expert_email_codes (email, code_hash, expires_at, sent_at, attempts) VALUES (?, ?, ?, ?, 0)
    ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, sent_at = excluded.sent_at, attempts = 0`)
    .run(email, codeHash(email, code), now + CODE_TTL, now);

  if (!isConfigured(mailRow())) {
    console.info(`[ekspert] ${email} uçun tasdiqlaş kodi (dev): ${code}`);
    return { ok: true, devCode: code };
  }
  try {
    await sendMail({ to: email, ...codeEmail(code) });
  } catch (err) {
    db.prepare('DELETE FROM expert_email_codes WHERE email = ?').run(email);
    console.error('[ekspert] tasdiqlaş xati yuborilmadi', err?.message);
    return { error: 'mail' };
  }
  return { ok: true };
}

/** Kodni tekshirish. Natija: { token } yoki { error: 'expired' | 'attempts' | 'code', left? } */
export function checkCode(email, code) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expert_email_codes WHERE email = ?').get(email);
  if (!row || row.expires_at < Date.now()) return { error: 'expired' };
  if (row.attempts >= MAX_ATTEMPTS) return { error: 'attempts' };
  if (!macEqual(codeHash(email, String(code ?? '').replace(/\D/g, '')), row.code_hash)) {
    db.prepare('UPDATE expert_email_codes SET attempts = attempts + 1 WHERE email = ?').run(email);
    const left = MAX_ATTEMPTS - row.attempts - 1;
    return left > 0 ? { error: 'code', left } : { error: 'attempts' };
  }
  db.prepare('DELETE FROM expert_email_codes WHERE email = ?').run(email);
  // Eskirgan kodlar ham tozalanadi
  db.prepare('DELETE FROM expert_email_codes WHERE expires_at < ?').run(Date.now() - CODE_TTL);
  return { token: tokenFor(email) };
}
