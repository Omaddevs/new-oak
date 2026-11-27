// GET /api/admin/experts — ekspertlik arizalari ro'yxati (Administrator va Super administrator)
import { listApplications } from '@/lib/experts';
import { adminRoute, pageParams } from '@/lib/http';

export const GET = adminRoute('experts', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 20);
  const out = listApplications({
    status: sp.get('status') ?? '',
    q: (sp.get('q') ?? '').trim().slice(0, 100),
    field: sp.get('field') ?? '',
    degree: sp.get('degree') ?? '',
    level: sp.get('level') ?? '',
    offset,
    size,
  });
  return { ...out, page, size };
});
