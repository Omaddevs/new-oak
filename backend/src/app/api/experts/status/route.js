// POST /api/experts/status — { ref, code }: ariza beruvchi o'z arizasi holatini ko'radi.
import { NextResponse } from 'next/server';
import { limitKey, normalizeRef } from '@/lib/corruption-crypto';
import { applicantView, findByTracking } from '@/lib/experts';
import { assertSameOrigin, clientKey, durableLimited, fail, readJson, route, str } from '@/lib/http';

const MINUTE = 60 * 1000;

export const POST = route(async (req) => {
  assertSameOrigin(req);
  // Kodni tanlab topishga qarshi: manzil bo'yicha va bitta ariza raqami bo'yicha alohida cheklov
  if (durableLimited(limitKey('expert-check', clientKey(req)), 20, 15 * MINUTE)) fail(429, 'rate');
  const body = await readJson(req, 4 * 1024);
  const ref = normalizeRef(body.ref);
  if (ref && durableLimited(limitKey('expert-ref', ref), 30, 60 * MINUTE)) fail(429, 'rate');
  const row = findByTracking(ref, str(body.code, 40));
  if (!row) fail(404, 'not_found');
  return NextResponse.json({ ok: true, application: applicantView(row) }, { headers: { 'Cache-Control': 'no-store' } });
});
