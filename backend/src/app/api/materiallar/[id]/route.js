import { NextResponse } from 'next/server';
import { loadMaterial } from '@/lib/oak-page';

const noStore = { 'Cache-Control': 'no-store' };

/** GET /api/materiallar/9049 — oak.uz dagi material to'liq matni (tuzilgan bloklar) */
export async function GET(_req, { params }) {
  const { id } = await params;
  if (!/^\d{1,7}$/.test(id)) return NextResponse.json({ error: 'Material topilmadi' }, { status: 404, headers: noStore });
  try {
    const item = await loadMaterial(id);
    return item
      ? NextResponse.json(item, { headers: { 'Cache-Control': 'public, max-age=300' } })
      : NextResponse.json({ error: 'Material topilmadi' }, { status: 404, headers: noStore });
  } catch (e) {
    return NextResponse.json({ error: 'oak.uz bilan bog‘lanib bo‘lmadi', detail: String(e.message || e) }, { status: 502, headers: noStore });
  }
}
