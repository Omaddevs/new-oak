// POST /api/chat/murojaat — chat oynasidan adminga xabar (ism, aloqa, matn). multipart/form-data, fayl qabul qilinmaydi
import { getDb } from '@/lib/db';
import { assertSameOrigin, clientKey, durableLimited, fail, route, str } from '@/lib/http';
import { notifyAppeal } from '@/lib/telegram';

const EMAIL = /^\S+@\S+\.\S+$/;

export const POST = route(async (req) => {
  assertSameOrigin(req);
  if (Number(req.headers.get('content-length')) > 64 * 1024) fail(413, 'too_large');
  if (durableLimited(`appeal:${clientKey(req)}`, 10, 10 * 60 * 1000)) fail(429, 'rate');
  let form;
  try { form = await req.formData(); } catch { fail(400, 'invalid'); }
  if (str(form.get('website'), 100)) return { ok: true, id: 0 }; // bot uchun yashirin maydon

  const name = str(form.get('name'), 200);
  const contact = str(form.get('contact'), 254);
  const message = str(form.get('message'), 5000);
  const isEmail = EMAIL.test(contact);
  const phoneDigits = contact.replace(/\D/g, '');
  const fields = {};
  if (name.length < 2) fields.name = 'required';
  if (!isEmail && phoneDigits.length < 7) fields.contact = 'invalid';
  if (message.length < 5) fields.message = 'required';
  if (Object.keys(fields).length) fail(400, 'fields', fields);

  const { lastInsertRowid: id } = getDb().prepare(`
    INSERT INTO appeals (kind, name, phone, email, subject, message)
    VALUES ('chat', ?, ?, ?, ?, ?)
  `).run(name, isEmail ? null : contact, isEmail ? contact : '', 'Chat orqali murojaat', message);
  try { notifyAppeal(Number(id)); } catch (err) { console.error('[telegram]', err); }
  return { ok: true, id: Number(id) };
});
