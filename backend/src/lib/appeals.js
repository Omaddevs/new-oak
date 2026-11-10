// Saytdan keladigan murojaatlar. Murojaatchi IP manzili saqlanmaydi.
import { getDb } from './db';
import { assertSameOrigin, clientKey, durableLimited, fail, readJson, route, str } from './http';
import { notifyAppeal } from './telegram';

const WINDOW = 10 * 60 * 1000; // 10 daqiqa
const MAX_PER_WINDOW = 10;
const EMAIL = /^\S+@\S+\.\S+$/;

function parseContact(d) {
  const a = { name: str(d.name, 300), email: str(d.email, 254), subject: str(d.subject, 300), message: str(d.msg ?? d.message, 20000) };
  const ok = a.name.length >= 3 && EMAIL.test(a.email) && a.subject.length >= 2 && a.message.length >= 5;
  return ok ? a : null;
}

function parseCorruption(d) {
  const a = {
    person_type: str(d.type, 10),
    name: str(d.name, 300),
    address: str(d.address, 500),
    phone: str(d.phone, 40),
    email: str(d.email, 254),
    message: str(d.message, 20000),
  };
  const ok = ['jismoniy', 'yuridik'].includes(a.person_type)
    && a.name.length >= 3
    && a.address.length >= 3
    && a.phone.replace(/\D/g, '').length >= 7
    && EMAIL.test(a.email)
    && a.message.length >= 5;
  return ok ? a : null;
}

const PARSERS = { contact: parseContact, corruption: parseCorruption };

/** POST /api/contact, /api/corruption uchun umumiy handler */
export const appealHandler = (kind) => route(async (req) => {
  assertSameOrigin(req);
  if (durableLimited(`appeal:${clientKey(req)}`, MAX_PER_WINDOW, WINDOW)) fail(429, 'Juda köp uriniş. Birozdan keyin qayta yuboring.');
  const data = await readJson(req, 64 * 1024);
  // Botlar uchun yashirin maydon: to'ldirilgan bo'lsa saqlamaymiz, lekin bot buni bilmaydi
  if (data.website) return { ok: true };
  const appeal = PARSERS[kind](data);
  if (!appeal) fail(400, 'Maydonlarni töğri töldiring');
  const { lastInsertRowid } = getDb().prepare(`
    INSERT INTO appeals (kind, person_type, name, address, phone, email, subject, message)
    VALUES (@kind, @person_type, @name, @address, @phone, @email, @subject, @message)
  `).run({ person_type: null, address: null, phone: null, subject: null, ...appeal, kind });
  // Telegram adminlariga: kutilmaydi, xatosi murojaatchiga ta'sir qilmaydi
  try { notifyAppeal(Number(lastInsertRowid)); } catch (err) { console.error('[telegram]', err); }
  return { ok: true };
});
