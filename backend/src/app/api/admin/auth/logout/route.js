import { NextResponse } from 'next/server';
import { currentToken, deleteSession, sessionCookie } from '@/lib/auth';
import { assertSameOrigin, route } from '@/lib/http';

export const POST = route(async (req) => {
  assertSameOrigin(req);
  deleteSession(await currentToken());
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie(req, '', new Date(0)));
  return res;
});
