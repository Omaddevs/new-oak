// POST /api/experts — "Ekspert bo'lish uchun ariza" (multipart/form-data: data = anketa JSON, file_* — hujjatlar).
// Natija: { ref, code } — ariza raqami va holatni ko'rish uchun maxfiy kod (kod faqat shu javobda bir marta).
import { NextResponse } from 'next/server';
import { limitKey } from '@/lib/corruption-crypto';
import { LIMITS } from '@/lib/expert-meta';
import { createApplication, findDuplicate, parseApplication, readFiles } from '@/lib/experts';
import { checkToken, verificationEnabled } from '@/lib/expert-verify';
import { assertSameOrigin, clientKey, durableLimited, fail, route } from '@/lib/http';

const FORM_OVERHEAD = 512 * 1024;

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const length = Number(req.headers.get('content-length'));
  if (!length) fail(411, 'length');
  if (length > LIMITS.filesTotal + FORM_OVERHEAD) fail(413, 'too_large');
  // Bir manzildan soatiga 5 ta ariza: spam va diskni to'ldirishga qarshi
  if (durableLimited(limitKey('expert-send', clientKey(req)), 5, 60 * 60 * 1000)) fail(429, 'rate');

  let form;
  try { form = await req.formData(); } catch { fail(400, 'invalid'); }
  if (String(form.get('website') ?? '').trim()) return { ok: true, ref: 'E-0000-000000', code: '0000-0000-0000-0000' }; // bot uchun

  const json = String(form.get('data') ?? '');
  if (json.length > 200 * 1024) fail(413, 'too_large');
  let raw;
  try { raw = JSON.parse(json); } catch { fail(400, 'invalid'); }

  const fields = {};
  const files = await readFiles(form, fields);
  const slots = new Set(files.map((f) => f.slot));
  const parsed = parseApplication(raw, slots);
  // Fayl xatosi (hajm, tur) "yuklanmagan" xatosidan ustun
  for (const [k, v] of Object.entries(parsed.fields)) if (!fields[k]) fields[k] = v;
  if (Object.keys(fields).length) fail(400, 'fields', fields);

  // E-mail tasdiqlangan bo'lishi shart (poçta sozlangan bo'lsa)
  const emailVerified = checkToken(parsed.data.personal.email, form.get('emailToken'));
  if (!emailVerified && verificationEnabled()) fail(400, 'fields', { 'personal.emailVerified': 'required' });
  parsed.data.verification = { email: emailVerified };

  // Takroriy profil: bir telefon yoki e-mail bilan bitta faol ariza
  if (findDuplicate(parsed.data.personal.phone, parsed.data.personal.email)) fail(409, 'duplicate');

  const { ref, code } = createApplication(parsed, files);
  return NextResponse.json({ ok: true, ref, code }, { headers: { 'Cache-Control': 'no-store' } });
});
