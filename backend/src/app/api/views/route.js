import { clientKey, limited, readJson, route } from '@/lib/http';
import { recordView } from '@/lib/views';

/** POST /api/views { kind: 'news' | 'material' | 'himoya', ref: '34239' } — sahifa ko'rilganini yozadi */
export const POST = route(async (req) => {
  const visitor = clientKey(req);
  if (limited(`views:${visitor}`, 120, 60000)) return { ok: true, counted: false };
  const { kind, ref } = await readJson(req, 1024);
  const counted = recordView({ kind, ref, visitor, userAgent: req.headers.get('user-agent') ?? '' });
  return { ok: true, counted };
});
