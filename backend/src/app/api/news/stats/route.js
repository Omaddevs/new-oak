import { NextResponse } from 'next/server';
import { route } from '@/lib/http';
import { allNewsStats } from '@/lib/news-engagement';

const TTL = 15000;
const memo = (globalThis.__oakNewsStats ??= { at: 0, stats: null });

/**
 * GET /api/news/stats — kartalar uchun ko'rishlar va layklar soni. /api/public/site keshidan alohida, chunki tez-tez o'zgaradi.
 * Sayt har ochilganda so'raladi va hamma yangilikni sanaydi: natija qisqa muddat xotirada turadi.
 */
export const GET = route(async () => {
  if (!memo.stats || Date.now() - memo.at > TTL) {
    memo.stats = allNewsStats();
    memo.at = Date.now();
  }
  return NextResponse.json({ stats: memo.stats }, { headers: { 'Cache-Control': 'no-store' } });
});
