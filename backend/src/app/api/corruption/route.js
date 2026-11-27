// POST /api/corruption — korrupsiya haqida xabar (multipart/form-data: maydonlar + 5 tagacha dalil fayli).
// IP manzil, brauzer va qurilma ma'lumoti saqlanmaydi: cheklov kaliti ham IP'ning HMAC xeshi, u ham vaqtinchalik.
import { NextResponse } from 'next/server';
import { createReport } from '@/lib/corruption';
import { limitKey } from '@/lib/corruption-crypto';
import { detectEvidence, safeFileName, stripMetadata } from '@/lib/corruption-files';
import { CATEGORY, CURRENCIES, FILE_LIMITS, LEADER, SUBJECT, TEXT_LIMITS } from '@/lib/corruption-meta';
import { assertSameOrigin, clientKey, durableLimited, fail, isIsoDate, route, str } from '@/lib/http';
import { notifyCorruption } from '@/lib/telegram';

const EMAIL = /^\S+@\S+\.\S+$/;
const FORM_OVERHEAD = 256 * 1024;
// Forma Toshkent sanasini yuboradi: UTC bilan solishtirilsa 00:00–05:00 orasida "bugun" rad etilardi
const tashkentToday = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const length = Number(req.headers.get('content-length'));
  if (!length) fail(411, 'length');
  if (length > FILE_LIMITS.total + FORM_OVERHEAD) fail(413, 'too_large');
  // Bir manzildan soatiga 5 ta xabar: spam va dalil fayllari bilan diskni to'ldirishga qarshi
  if (durableLimited(limitKey('corr-send', clientKey(req)), 5, 60 * 60 * 1000)) fail(429, 'rate');

  let form;
  try { form = await req.formData(); } catch { fail(400, 'invalid'); }
  if (str(form.get('website'), 100)) return { ok: true, ref: 'K-0000-000000', code: '0000-0000-0000-0000' }; // bot uchun

  const anonymous = form.get('mode') !== 'identified';
  const input = {
    anonymous,
    category: str(form.get('category'), 30),
    subject: str(form.get('subject'), 30),
    leadership: str(form.get('leadership'), 20) || 'no',
    organization: str(form.get('organization'), 300),
    person: str(form.get('person'), 300),
    date: str(form.get('date'), 10),
    amount: str(form.get('amount'), 40).replace(/[^\d.,\s]/g, '').trim(),
    currency: str(form.get('currency'), 3),
    description: str(form.get('description'), TEXT_LIMITS.description),
    // Anonim xabarda shaxsiy maydonlar yuborilgan bo'lsa ham saqlanmaydi
    name: anonymous ? '' : str(form.get('name'), 200),
    phone: anonymous ? '' : str(form.get('phone'), 40),
    email: anonymous ? '' : str(form.get('email'), 254),
  };

  const fields = {};
  if (!CATEGORY[input.category]) fields.category = 'required';
  if (!SUBJECT[input.subject]) fields.subject = 'required';
  if (!LEADER[input.leadership]) fields.leadership = 'invalid';
  if (input.description.length < TEXT_LIMITS.descriptionMin) fields.description = 'short';
  if (input.date && (!isIsoDate(input.date) || input.date > tashkentToday() || input.date < '2000-01-01')) fields.date = 'invalid';
  if (input.amount && !CURRENCIES.includes(input.currency)) fields.currency = 'invalid';
  if (!input.amount) input.currency = '';
  if (!anonymous) {
    if (input.name.length < 3) fields.name = 'required';
    const phoneOk = input.phone.replace(/\D/g, '').length >= 9;
    const emailOk = EMAIL.test(input.email);
    if (!phoneOk && !emailOk) fields.contact = 'required';
    if (input.email && !emailOk) fields.email = 'invalid';
  }
  if (form.get('confirm') !== '1') fields.confirm = 'required';

  const raw = form.getAll('files').filter((f) => f && typeof f === 'object' && f.size > 0);
  if (raw.length > FILE_LIMITS.count) fields.files = 'count';
  let total = 0;
  const files = [];
  for (const f of raw.slice(0, FILE_LIMITS.count)) {
    total += f.size;
    if (f.size > FILE_LIMITS.each || total > FILE_LIMITS.total) { fields.files = 'size'; break; }
    const buf = Buffer.from(await f.arrayBuffer());
    const type = detectEvidence(buf, f.name);
    if (!type) { fields.files = 'type'; break; }
    const clean = stripMetadata(buf, type);
    files.push({ buf: clean.buf, cleaned: clean.cleaned, type, name: safeFileName(f.name, type.ext) });
  }
  if (Object.keys(fields).length) fail(400, 'fields', fields);

  const { ref, code } = createReport(input, files);
  // Telegram'ga faqat "yangi xabar keldi" — mazmunsiz. Rahbariyatga oid xabar haqida umuman bildirilmaydi
  if (input.leadership === 'no') {
    try { notifyCorruption(); } catch (err) { console.error('[telegram]', err); }
  }
  return NextResponse.json({ ok: true, ref, code }, { headers: { 'Cache-Control': 'no-store' } });
});
