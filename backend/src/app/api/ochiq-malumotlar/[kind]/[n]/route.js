import { NextResponse } from 'next/server';
import { REGISTER_KINDS, registerPage } from '@/lib/archive';
import { readLimit } from '@/lib/http';

/** GET /api/ochiq-malumotlar/degree/1?q=&sahifa=2 — reestr jadvalining bitta sahifasi */
export async function GET(req, { params }) {
  const over = readLimit(req, 'oak');
  if (over) return over;
  const { kind, n } = await params;
  const { searchParams } = new URL(req.url);
  const data = REGISTER_KINDS.includes(kind) && /^[1-4]$/.test(n)
    ? registerPage(kind, Number(n), { q: searchParams.get('q') ?? '', page: Number(searchParams.get('sahifa')) })
    : null;
  return data
    ? NextResponse.json(data, { headers: { 'Cache-Control': 'public, max-age=60' } })
    : NextResponse.json({ error: 'Reestr topilmadi' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
}
