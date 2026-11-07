import { NextResponse } from 'next/server';
import { elonDetail } from '@/lib/archive';
import { readLimit } from '@/lib/http';

/** GET /api/elonlar/34507 — bitta e'lon (to'liq matn) */
export async function GET(req, { params }) {
  const over = readLimit(req, 'oak');
  if (over) return over;
  const { id } = await params;
  const item = /^\d{1,7}$/.test(id) ? elonDetail(Number(id)) : null;
  return item
    ? NextResponse.json(item, { headers: { 'Cache-Control': 'public, max-age=60' } })
    : NextResponse.json({ error: 'E’lon topilmadi' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
}
