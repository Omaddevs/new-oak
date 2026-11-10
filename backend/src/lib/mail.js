// E-mail yuborish: SMTP sozlamalari (admin panel → Sayt sozlamalari → E-poçta va obuna) va xat shablonlari.
// Parol TOTP_KEY bilan shifrlanadi va panelga hech qachon qaytarilmaydi.
import nodemailer from 'nodemailer';
import { getDb } from './db.js';
import { openSecret, sealSecret } from './totp.js';
import { cyrillicToLatin, latinToCyrillic } from './translit.js';

export const EMAIL_RE = /^[^\s@"<>(),;:\\[\]]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
export const normalizeEmail = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : '');
export const isEmail = (v) => v.length <= 254 && EMAIL_RE.test(v);

const HOST_RE = /^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?$/i;
export const isHost = (v) => HOST_RE.test(v) && !v.includes('..');

/** Bazadagi qator (parol ochilmagan) */
export const mailRow = () => getDb().prepare('SELECT * FROM mail_config WHERE id = 1').get();

/** Panel uchun: parolning o'zi yo'q, faqat bor-yo'qligi */
export function publicMailConfig(row = mailRow()) {
  return {
    host: row.host,
    port: row.port,
    security: row.security,
    username: row.username,
    hasPassword: Boolean(row.pass_sealed),
    fromName: row.from_name,
    fromEmail: row.from_email,
    enabled: Boolean(row.enabled),
    autoSend: Boolean(row.auto_send),
    perMinute: row.per_minute,
    lastError: row.last_error,
    verifiedAt: row.verified_at,
    updatedBy: row.updated_by,
    updatedAt: row.updated_at,
    configured: isConfigured(row),
  };
}

export const isConfigured = (row = mailRow()) => Boolean(row.host && row.from_email);

/** Saytdagi obuna formasi ishlaydimi */
export const newsletterEnabled = () => {
  const row = mailRow();
  return Boolean(row.enabled) && isConfigured(row) && Boolean(siteUrl());
};

export function sealPassword(pass) {
  try {
    return sealSecret(Buffer.from(pass, 'utf8'));
  } catch {
    throw Object.assign(new Error('Serverda TOTP_KEY sozlanmagan (kamida 32 belgi): parolni şifrlab saqlab bölmaydi. .env.example ga qarang.'), { status: 500 });
  }
}

/** Xatlardagi havolalar uchun saytning ochiq manzili. Production'da SITE_URL majburiy */
export function siteUrl() {
  const raw = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[^/\s]+$/i.test(raw)) return raw;
  return process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173';
}

function transportOptions(row) {
  return {
    host: row.host,
    port: row.port,
    secure: row.security === 'ssl',
    requireTLS: row.security === 'starttls',
    ignoreTLS: row.security === 'none',
    auth: row.username ? { user: row.username, pass: row.pass_sealed ? openSecret(row.pass_sealed).toString('utf8') : '' } : undefined,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
    tls: { minVersion: 'TLSv1.2' },
  };
}

// Bitta ulanish qayta ishlatiladi; sozlama o'zgarsa yangisi ochiladi
const cache = (globalThis.__oakMailTransport ??= { key: null, transport: null });

export function getTransport(row = mailRow()) {
  const key = `${row.host}|${row.port}|${row.security}|${row.username}|${row.pass_sealed}|${row.updated_at}`;
  if (cache.key !== key) {
    cache.transport?.close();
    cache.transport = nodemailer.createTransport({ ...transportOptions(row), pool: true, maxConnections: 1 });
    cache.key = key;
  }
  return cache.transport;
}

export function resetTransport() {
  cache.transport?.close();
  cache.transport = null;
  cache.key = null;
}

/** Serverga ulanib, login va parolni tekshiradi (xat yubormaydi) */
export async function verifyMail(row = mailRow()) {
  const t = nodemailer.createTransport(transportOptions(row));
  try {
    await t.verify();
  } finally {
    t.close();
  }
}

/** SMTP xatosini xodim tushunadigan matnga aylantiradi */
export function mailErrorText(err) {
  const code = err?.code;
  const rc = err?.responseCode;
  if (code === 'EAUTH' || rc === 535 || rc === 534) return 'Login yoki parol notöğri (server rad etdi). Ilova paroli kerak bölişi mumkin.';
  if (code === 'EDNS' || code === 'ENOTFOUND') return 'Server manzili topilmadi. Host nomini tekşiring.';
  if (code === 'ETIMEDOUT' || code === 'ECONNECTION' || code === 'ECONNREFUSED' || code === 'ESOCKET') {
    return 'Serverga ulanib bölmadi. Host, port va himoya turini (SSL 465 / STARTTLS 587) tekşiring, server tarmoği bu portga çiqa olişini ham.';
  }
  if (code === 'ETLS') return 'TLS ulanişi örnatilmadi. Himoya turini almaştirib köring.';
  if (code === 'EENVELOPE' || rc === 550 || rc === 553) return `Server xatni qabul qilmadi: ${String(err.response ?? err.message).slice(0, 200)}`;
  return String(err?.response ?? err?.message ?? err).slice(0, 300);
}

/** Qayta urinish foyda bermaydigan xato (manzil yo'q, rad etildi) */
export const isPermanent = (err) => {
  const rc = Number(err?.responseCode);
  return rc >= 500 && rc < 600 && rc !== 535;
};

export async function sendMail({ to, subject, html, text, headers }, row = mailRow()) {
  if (!isConfigured(row)) throw Object.assign(new Error('Poçta sozlanmagan'), { code: 'ECONFIG' });
  const from = row.from_name ? { name: row.from_name, address: row.from_email } : row.from_email;
  return getTransport(row).sendMail({ from, to, subject, html, text, headers });
}

/* ---------- Shablonlar ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const T = {
  uz: {
    org: 'Oliy attestatsiya komissiyasi',
    confirmSubject: 'Obunani tasdiqlang — oak.uz',
    confirmTitle: 'Yangiliklarga obunani tasdiqlang',
    confirmText: 'Siz (yoki kimdir sizning manzilingizni kiritib) Oliy attestatsiya komissiyasi yangiliklariga obuna bölmoqçisiz. Tasdiqlaş uçun tugmani bosing.',
    confirmBtn: 'Obunani tasdiqlaş',
    confirmIgnore: 'Agar obuna bölmagan bölsangiz, bu xatga e’tibor bermang: tasdiqlanmagan manzilga boşqa xat yuborilmaydi.',
    more: 'Batafsil',
    footer: 'Siz oak.uz yangiliklariga obuna bölgansiz.',
    unsubscribe: 'Obunadan çiqiş',
    testSubject: 'Sinov xati — oak.uz',
    testText: 'Bu sinov xati. U yetib kelgan bölsa, poçta sozlamalari töğri.',
  },
  ru: {
    org: 'Высшая аттестационная комиссия',
    confirmSubject: 'Подтвердите подписку — oak.uz',
    confirmTitle: 'Подтвердите подписку на новости',
    confirmText: 'Вы (или кто-то, указав ваш адрес) хотите подписаться на новости Высшей аттестационной комиссии. Нажмите кнопку для подтверждения.',
    confirmBtn: 'Подтвердить подписку',
    confirmIgnore: 'Если вы не подписывались, просто проигнорируйте это письмо: на неподтверждённый адрес письма не отправляются.',
    more: 'Подробнее',
    footer: 'Вы подписаны на новости oak.uz.',
    unsubscribe: 'Отписаться',
    testSubject: 'Тестовое письмо — oak.uz',
    testText: 'Это тестовое письмо. Если оно пришло, настройки почты верны.',
  },
  en: {
    org: 'Higher Attestation Commission',
    confirmSubject: 'Confirm your subscription — oak.uz',
    confirmTitle: 'Confirm your news subscription',
    confirmText: 'You (or someone using your address) asked to receive news from the Higher Attestation Commission. Press the button to confirm.',
    confirmBtn: 'Confirm subscription',
    confirmIgnore: 'If this was not you, ignore this email: unconfirmed addresses receive nothing else.',
    more: 'Read more',
    footer: 'You are subscribed to oak.uz news.',
    unsubscribe: 'Unsubscribe',
    testSubject: 'Test email — oak.uz',
    testText: 'This is a test email. If you received it, the mail settings are correct.',
  },
};
const tr = (lang) => T[lang === 'ru' || lang === 'en' ? lang : 'uz'];

function layout({ lang, body, unsubscribeUrl }) {
  const s = tr(lang);
  const site = siteUrl();
  return `<!doctype html><html lang="${lang === 'uzc' ? 'uz' : esc(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#2a3140">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fa;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#0b4ea2;padding:18px 24px"><a href="${esc(site)}" style="color:#ffffff;text-decoration:none;font-size:18px;font-weight:bold">${esc(s.org)}</a></td></tr>
<tr><td style="padding:24px">${body}</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #e3e8f0;color:#6b7486;font-size:12px;line-height:1.5">
${unsubscribeUrl ? `${esc(s.footer)} <a href="${esc(unsubscribeUrl)}" style="color:#1e6fd9">${esc(s.unsubscribe)}</a><br>` : ''}
<a href="${esc(site)}" style="color:#6b7486">${esc(site.replace(/^https?:\/\//, ''))}</a></td></tr>
</table></td></tr></table></body></html>`;
}

// Sahifa obunachi tanlagan tilda ochiladi (sayt ?lang= ni o'qiydi va manzildan olib tashlaydi)
const langQs = (lang) => (['uzc', 'ru', 'en'].includes(lang) ? `&lang=${lang}` : '');
export const confirmUrl = (token, lang) => `${siteUrl()}/obuna?amal=tasdiq&t=${encodeURIComponent(token)}${langQs(lang)}`;
export const unsubscribeUrl = (token, lang) => `${siteUrl()}/obuna?amal=bekor&t=${encodeURIComponent(token)}${langQs(lang)}`;
/** Gmail/Yandex "Obunadan chiqish" tugmasi (RFC 8058): bosilganda to'g'ridan-to'g'ri POST */
export const oneClickUrl = (token) => `${siteUrl()}/api/obuna/bekor?t=${encodeURIComponent(token)}`;

export function confirmEmail({ lang, token }) {
  const s = tr(lang);
  const url = confirmUrl(token, lang);
  return {
    subject: s.confirmSubject,
    html: layout({
      lang,
      body: `<h1 style="margin:0 0 12px;font-size:20px;color:#1b1f2a">${esc(s.confirmTitle)}</h1>
<p style="margin:0 0 20px;line-height:1.6">${esc(s.confirmText)}</p>
<p style="margin:0 0 20px"><a href="${esc(url)}" style="display:inline-block;background:#1662c4;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold">${esc(s.confirmBtn)}</a></p>
<p style="margin:0;color:#6b7486;font-size:13px;line-height:1.5">${esc(s.confirmIgnore)}</p>`,
    }),
    text: `${s.confirmTitle}\n\n${s.confirmText}\n\n${url}\n\n${s.confirmIgnore}`,
  };
}

export function testEmail() {
  const s = tr('uz');
  return { subject: s.testSubject, html: layout({ lang: 'uz', body: `<p style="margin:0;line-height:1.6">${esc(s.testText)}</p>` }), text: s.testText };
}

const absolute = (path) => (path?.startsWith('/') && !path.startsWith('//') ? `${siteUrl()}${path}` : null);

/** Bazadagi matn obunachi tilidagi yozuvga (saytdagi localizeText kabi): lotin, kirill; rus va ingliz — lotin */
const inScript = (lang, s) => (lang === 'uzc' ? latinToCyrillic(s) : cyrillicToLatin(s));

/** Yangilik(lar) xati. items: [{ title, excerpt, date, url, image }] */
export function newsEmail({ lang, token, subject: rawSubject, items: rawItems }) {
  const s = tr(lang);
  const subject = inScript(lang, rawSubject);
  const items = rawItems.map((it) => ({ ...it, title: inScript(lang, it.title), excerpt: inScript(lang, it.excerpt ?? '') }));
  const unsub = unsubscribeUrl(token, lang);
  const blocks = items.map((it) => {
    const img = absolute(it.image);
    const url = absolute(it.url) ?? siteUrl();
    return `<div style="margin:0 0 24px">
${img ? `<a href="${esc(url)}"><img src="${esc(img)}" alt="" width="552" style="display:block;width:100%;max-width:552px;height:auto;border-radius:8px;margin:0 0 12px"></a>` : ''}
<p style="margin:0 0 4px;color:#6b7486;font-size:13px">${esc(it.date)}</p>
<h2 style="margin:0 0 8px;font-size:18px;line-height:1.35"><a href="${esc(url)}" style="color:#1b1f2a;text-decoration:none">${esc(it.title)}</a></h2>
${it.excerpt ? `<p style="margin:0 0 10px;line-height:1.6">${esc(it.excerpt)}</p>` : ''}
<a href="${esc(url)}" style="color:#1e6fd9;font-weight:bold;text-decoration:none">${esc(s.more)} →</a></div>`;
  }).join('');
  return {
    subject,
    html: layout({ lang, unsubscribeUrl: unsub, body: blocks }),
    text: `${items.map((it) => `${it.date}\n${it.title}\n${it.excerpt ? `${it.excerpt}\n` : ''}${absolute(it.url) ?? siteUrl()}`).join('\n\n')}\n\n—\n${s.unsubscribe}: ${unsub}`,
    headers: { 'List-Unsubscribe': `<${oneClickUrl(token)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  };
}
