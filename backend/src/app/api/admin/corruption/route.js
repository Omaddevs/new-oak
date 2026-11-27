// GET /api/admin/corruption — ro'yxat va xavflar monitoringi. O'chirish (DELETE) yo'q: xabarlarni o'chirib bo'lmaydi.
import { listReports, reportStats } from '@/lib/corruption';
import { corruptionRoute } from '@/lib/corruption-http';
import { pageParams } from '@/lib/http';

export const GET = corruptionRoute(async ({ req }) => {
  const { sp, page, size } = pageParams(req, 20);
  const list = listReports({
    status: sp.get('status'), category: sp.get('category'), leadership: sp.get('leadership'), q: sp.get('q'), page, size,
  });
  return { ...list, page, size, stats: reportStats() };
});
