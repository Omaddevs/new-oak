import { NextResponse } from 'next/server';
import { ELON_LISTS, elonListPage } from '@/lib/archive';
import { readLimit } from '@/lib/http';

const DEGREES = ['PhD', 'DSc'];

/** GET /api/elonlar?list=31&page=2&q=karimov&degree=PhD */
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const q = (sp.get('q') ?? '').slice(0, 100);
  // Qidiruv oddiy sahifadan qimmatroq
  const over = q.trim() ? readLimit(req, 'oak-search', 60) : readLimit(req, 'oak');
  if (over) return over;
  const list = Number(sp.get('list'));
  const page = Math.min(9999, Math.max(1, Number.parseInt(sp.get('page'), 10) || 1));
  if (!ELON_LISTS.includes(list)) return NextResponse.json({ error: 'Noma’lum ro‘yxat' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  const degree = DEGREES.includes(sp.get('degree')) ? sp.get('degree') : '';
  return NextResponse.json(elonListPage(list, page, { q, degree }), { headers: { 'Cache-Control': 'public, max-age=60' } });
}
