import { NextResponse } from 'next/server';
import { assertSameOrigin, clientKey, limited, readJson, route } from '@/lib/http';
import { newsEngagement } from '@/lib/news-engagement';
import { recordView, REF } from '@/lib/views';
import { rememberVisitor, visitorOf } from '@/lib/visitor';

/**
 * POST /api/views { kind: 'news' | 'material' | 'himoya', ref: '34239' } — sahifa ko'rilganini yozadi.
 * Yangilik uchun javobda joriy hisoblagichlar ham bo'ladi: { views, likes, liked }
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const ip = clientKey(req);
  const visitor = visitorOf(req);
  const { kind, ref } = await readJson(req, 1024);
  const counted = !limited(`views:${ip}`, 120, 60000) && recordView({
    kind, ref, visitor: visitor.id, ip, userAgent: req.headers.get('user-agent') ?? '',
  });
  const engagement = kind === 'news' && REF.test(String(ref ?? '')) ? newsEngagement(String(ref), visitor.id) : null;
  return rememberVisitor(req, NextResponse.json({ ok: true, counted, ...engagement }), visitor);
});
