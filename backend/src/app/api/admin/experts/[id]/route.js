// GET — ariza to'liq; PATCH { status?, note?, internal? } — holat, ariza beruvchiga ko'rinadigan izoh, ichki izoh
import { NextResponse } from 'next/server';
import { audit } from '@/lib/audit';
import { STATUS } from '@/lib/expert-meta';
import { getApplication, updateApplication } from '@/lib/experts';
import { adminRoute, fail, readJson } from '@/lib/http';

const NO_STORE = { 'Cache-Control': 'no-store, private' };
const idOf = (params) => {
  const id = Number.parseInt(params.id, 10);
  if (!(id > 0)) fail(404, 'Ariza topilmadi');
  return id;
};

export const GET = adminRoute('experts', async ({ params, user }) => {
  const app = getApplication(idOf(params), user);
  if (!app) fail(404, 'Ariza topilmadi');
  return NextResponse.json({ ok: true, application: app }, { headers: NO_STORE });
});

export const PATCH = adminRoute('experts', async ({ req, params, user }) => {
  const id = idOf(params);
  const body = await readJson(req, 16 * 1024);
  if (body.status !== undefined && !STATUS[body.status]) fail(400, 'Notöğri holat');
  const before = getApplication(id, user);
  if (!before) fail(404, 'Ariza topilmadi');
  updateApplication(id, { status: body.status, note: body.note, internal: body.internal }, user);
  audit(user, 'update', 'expert', before.ref, body.status && body.status !== before.status
    ? `Holat: ${STATUS[before.status]?.label} → ${STATUS[body.status]?.label}`
    : 'Izoh yangilandi');
  return NextResponse.json({ ok: true, application: getApplication(id, user) }, { headers: NO_STORE });
});
