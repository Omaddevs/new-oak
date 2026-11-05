import { NextResponse } from 'next/server';
import { KINDS, loadOpenData, pickRows } from '@/lib/oak-open-data';

const noStore = { 'Cache-Control': 'no-store' };

/** GET /api/ochiq-malumotlar/degree/1?q=&sahifa=2 — reestr jadvalining bitta sahifasi */
export async function GET(req, { params }) {
  const { kind, n } = await params;
  if (!KINDS.has(kind) || !/^[1-4]$/.test(n)) return NextResponse.json({ error: 'Reestr topilmadi' }, { status: 404, headers: noStore });
  const { searchParams } = new URL(req.url);
  try {
    const data = await loadOpenData(kind, n);
    if (!data) return NextResponse.json({ error: 'Reestr topilmadi' }, { status: 404, headers: noStore });
    const body = pickRows(data, { q: searchParams.get('q') ?? '', page: Number(searchParams.get('sahifa')) });
    return NextResponse.json(body, { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch (e) {
    return NextResponse.json({ error: 'oak.uz bilan bog‘lanib bo‘lmadi', detail: String(e.message || e) }, { status: 502, headers: noStore });
  }
}
