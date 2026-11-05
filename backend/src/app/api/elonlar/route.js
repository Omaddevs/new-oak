import { NextResponse } from 'next/server';
import { LISTS, loadList } from '@/lib/elonlar';

/** GET /api/elonlar?list=31&page=2 */
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const list = sp.get('list') ?? '';
  const page = Math.min(9999, Math.max(1, Number.parseInt(sp.get('page'), 10) || 1));
  if (!LISTS.has(list)) return NextResponse.json({ error: 'Noma’lum ro‘yxat' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  try {
    return NextResponse.json(await loadList(list, page), { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch (e) {
    return NextResponse.json({ error: 'oak.uz bilan bog‘lanib bo‘lmadi', detail: String(e.message || e) }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
