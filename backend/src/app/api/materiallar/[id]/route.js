import { NextResponse } from 'next/server';
import { materialDetail } from '@/lib/archive';
import { readLimit } from '@/lib/http';

/** GET /api/materiallar/9049 — material to'liq matni (tuzilgan bloklar) */
export async function GET(req, { params }) {
  const over = readLimit(req, 'oak');
  if (over) return over;
  const { id } = await params;
  const item = /^\d{1,7}$/.test(id) ? materialDetail(Number(id)) : null;
  return item
    ? NextResponse.json(item, { headers: { 'Cache-Control': 'public, max-age=60' } })
    : NextResponse.json({ error: 'Material topilmadi' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
}
