import { NextResponse } from 'next/server';
import { assertSameOrigin, clientKey, fail, limited, readJson, readLimit, route } from '@/lib/http';
import { POLL_CHOICES, castPollVote, pollChoiceOf, pollResults } from '@/lib/poll';
import { rememberVisitor, visitorOf } from '@/lib/visitor';

// Bitta IP ortida butun tashkilot bo'lishi mumkin; bu chegara faqat sun'iy oshirishga to'siq
const MAX_NEW_VOTES_PER_IP = 300;
const DAY_MS = 86400000;

/** GET /api/poll → { total, counts, mine }. Cookie shu yerda beriladi: ovoz usiz qabul qilinmaydi */
export const GET = route(async (req) => {
  const tooMany = readLimit(req, 'poll');
  if (tooMany) return tooMany;
  const visitor = visitorOf(req);
  const body = { ok: true, ...pollResults(), mine: visitor.fresh ? null : pollChoiceOf(visitor.id) };
  const res = NextResponse.json(body, { headers: { 'Cache-Control': 'no-store' } });
  return rememberVisitor(req, res, visitor);
});

/** POST /api/poll { choice } → { total, counts, mine } */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const ip = clientKey(req);
  if (limited(`poll:${ip}`, 30, 60000)) fail(429, 'Juda köp uriniş. Birozdan söng qayta urining');
  const { choice } = await readJson(req, 256);
  if (!POLL_CHOICES.includes(choice)) fail(400, 'Notöğri ma’lumot');
  // Cookie so'rovnoma ochilganda beriladi: usiz kelgan so'rov soxta ovoz yaratmasin
  const visitor = visitorOf(req);
  if (visitor.fresh) fail(409, 'Sahifani yangilab, qayta urining');
  const isNew = !pollChoiceOf(visitor.id);
  if (isNew && limited(`pollip:${ip}`, MAX_NEW_VOTES_PER_IP, DAY_MS)) fail(429, 'Juda köp uriniş. Ertaga qayta urining');
  castPollVote(visitor.id, choice);
  return { ok: true, ...pollResults(), mine: choice };
});
