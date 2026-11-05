import { NextResponse } from 'next/server';
import { loadDetail } from '@/lib/elonlar';

const noStore = { 'Cache-Control': 'no-store' };

/** GET /api/elonlar/34507 — bitta e'lon (to'liq matn) */
export async function GET(_req, { params }) {
  const { id } = await params;
  if (!/^\d{1,7}$/.test(id)) return NextResponse.json({ error: 'E’lon topilmadi' }, { status: 404, headers: noStore });
  try {
    const item = await loadDetail(id);
    return item
      ? NextResponse.json(item, { headers: { 'Cache-Control': 'public, max-age=300' } })
      : NextResponse.json({ error: 'E’lon topilmadi' }, { status: 404, headers: noStore });
  } catch (e) {
    return NextResponse.json({ error: 'oak.uz bilan bog‘lanib bo‘lmadi', detail: String(e.message || e) }, { status: 502, headers: noStore });
  }
}
