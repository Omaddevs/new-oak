// POST /api/corruption/status — xabar beruvchi raqam va maxfiy kod bilan holatni ko'radi, qo'shimcha ma'lumot yuboradi.
// { ref, code } — faqat ko'rish; { ref, code, message } — qo'shimcha ma'lumot ham yuboriladi.
import { NextResponse } from 'next/server';
import { addReporterMessage, findByTracking, reporterView } from '@/lib/corruption';
import { getDb } from '@/lib/db';
import { limitKey, normalizeRef } from '@/lib/corruption-crypto';
import { TEXT_LIMITS } from '@/lib/corruption-meta';
import { assertSameOrigin, clientKey, durableLimited, fail, readJson, route, str } from '@/lib/http';

const MINUTE = 60 * 1000;

export const POST = route(async (req) => {
  assertSameOrigin(req);
  // Kodni tanlab topishga qarshi: manzil bo'yicha va bitta xabar raqami bo'yicha alohida cheklov
  if (durableLimited(limitKey('corr-check', clientKey(req)), 20, 15 * MINUTE)) fail(429, 'rate');
  const body = await readJson(req, 16 * 1024);
  const ref = normalizeRef(body.ref);
  if (ref && durableLimited(limitKey('corr-ref', ref), 30, 60 * MINUTE)) fail(429, 'rate');

  const row = findByTracking(ref, str(body.code, 40));
  if (!row) fail(404, 'not_found');

  const message = str(body.message, TEXT_LIMITS.message);
  if (body.message !== undefined) {
    if (message.length < 5) fail(400, 'fields', { message: 'short' });
    if (durableLimited(limitKey('corr-msg', ref), 10, 24 * 60 * MINUTE)) fail(429, 'rate');
    addReporterMessage(row, message);
  }
  const fresh = getDb().prepare('SELECT * FROM corruption_reports WHERE id = ?').get(row.id);
  return NextResponse.json({ ok: true, report: reporterView(fresh) }, { headers: { 'Cache-Control': 'no-store' } });
});
