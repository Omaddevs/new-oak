// /api/experts/verify — ariza beruvchining e-mail manzilini tasdiqlash.
// GET → { required } — saytda tasdiqlash yoqilganmi.
// POST { action: 'send', email, phone } → kod xatda yuboriladi (takroriy ariza bo'lsa — darhol 409 duplicate).
// POST { action: 'check', email, code } → { token } — ariza yuborilganda shu token beriladi.
import { NextResponse } from 'next/server';
import { limitKey } from '@/lib/corruption-crypto';
import { findDuplicate } from '@/lib/experts';
import { checkCode, sendCode, verificationEnabled } from '@/lib/expert-verify';
import { assertSameOrigin, clientKey, durableLimited, fail, readJson, route } from '@/lib/http';
import { isEmail, normalizeEmail } from '@/lib/mail';

const noStore = { 'Cache-Control': 'no-store' };

export const GET = route(async () => NextResponse.json({ ok: true, required: verificationEnabled() }, { headers: noStore }));

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const body = await readJson(req, 4096);
  const email = normalizeEmail(body?.email);
  if (!isEmail(email)) fail(400, 'email');
  if (!verificationEnabled()) fail(409, 'disabled');

  if (body.action === 'send') {
    // Bir manzildan soatiga 10 ta xat: poçtani spam uçun ishlatib bölmasin
    if (durableLimited(limitKey('expert-verify-send', clientKey(req)), 10, 60 * 60 * 1000)) fail(429, 'rate');
    if (findDuplicate(String(body.phone ?? ''), email)) fail(409, 'duplicate');
    const r = await sendCode(email);
    if (r.error === 'wait') return NextResponse.json({ ok: false, error: 'wait', retryIn: r.retryIn }, { status: 429, headers: noStore });
    if (r.error) fail(502, r.error);
    return NextResponse.json({ ok: true, ...(r.devCode ? { devCode: r.devCode } : {}) }, { headers: noStore });
  }

  if (body.action === 'check') {
    if (durableLimited(limitKey('expert-verify-check', clientKey(req)), 30, 60 * 60 * 1000)) fail(429, 'rate');
    const r = checkCode(email, body.code);
    if (r.error) return NextResponse.json({ ok: false, error: r.error, left: r.left }, { status: 400, headers: noStore });
    return NextResponse.json({ ok: true, token: r.token }, { headers: noStore });
  }
  fail(400, 'action');
});
