import { materialAdminList } from '@/lib/archive';
import { adminRoute, pageParams } from '@/lib/http';

export const GET = adminRoute('content', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 15);
  return { ...materialAdminList({ q: sp.get('q')?.slice(0, 100), limit: size, offset }), page, size };
});
