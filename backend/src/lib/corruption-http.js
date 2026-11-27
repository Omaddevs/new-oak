// Antikorrupsiya bo'limi API'lari: Super administrator + bo'lim qayta tasdiq bilan ochilgan bo'lishi shart.
import { NextResponse } from 'next/server';
import { unlockedUntil } from './corruption';
import { adminRoute, fail } from './http';

const NO_STORE = { 'Cache-Control': 'no-store, private', 'X-Robots-Tag': 'noindex, nofollow' };

/** handler({ req, user, params }). Bo'lim yopiq bo'lsa — 423 (panel qayta tasdiq oynasini ko'rsatadi) */
export const corruptionRoute = (handler) => adminRoute('corruption', async (ctx) => {
  if (!(await unlockedUntil())) fail(423, 'Bölim yopiq: qayta tasdiqlang');
  const out = await handler(ctx);
  return out instanceof Response ? out : NextResponse.json(out ?? { ok: true }, { headers: NO_STORE });
});
