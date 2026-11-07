import { NextResponse } from 'next/server';
import { materialCatalog, materialList } from '@/lib/archive';
import { readLimit } from '@/lib/http';

const CACHE = { 'Cache-Control': 'public, max-age=60' };

/** GET /api/materiallar — bo'limlar; ?list=22&page=1&q= — bitta bo'lim ro'yxati */
export async function GET(req) {
  const over = readLimit(req, 'oak');
  if (over) return over;
  const sp = new URL(req.url).searchParams;
  const raw = sp.get('list');
  if (raw === null) return NextResponse.json({ lists: materialCatalog() }, { headers: CACHE });
  const page = Math.min(9999, Math.max(1, Number.parseInt(sp.get('page'), 10) || 1));
  const data = /^\d{1,4}$/.test(raw) ? materialList(Number(raw), { q: sp.get('q') ?? '', page }) : null;
  return data
    ? NextResponse.json(data, { headers: CACHE })
    : NextResponse.json({ error: 'Bo‘lim topilmadi' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
}
