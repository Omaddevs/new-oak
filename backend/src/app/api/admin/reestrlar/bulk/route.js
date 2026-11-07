import { REGISTER_KINDS, registerBatchDelete, registerColumns, registerRowsAdd } from '@/lib/archive';
import { cellsPayload } from '@/lib/archive-payload';
import { contentChanged } from '@/lib/audit';
import { adminRoute, fail, readJson } from '@/lib/http';

const MAX_ROWS = 5000;
const MAX_BYTES = 20 * 1024 * 1024;

export const POST = adminRoute('content', async ({ req, user }) => {
  const d = await readJson(req, MAX_BYTES);
  const n = Number(d.n);
  if (!REGISTER_KINDS.includes(d.kind) || ![1, 2, 3, 4].includes(n)) fail(404, 'Reestr topilmadi');
  const columns = registerColumns(d.kind, n) ?? fail(404, 'Reestr topilmadi');
  if (!Array.isArray(d.rows) || !d.rows.length) fail(400, 'Qatorlar yo‘q');
  if (d.rows.length > MAX_ROWS) fail(400, `Bir marta ko‘pi bilan ${MAX_ROWS} ta qator yuklash mumkin`);
  const rows = d.rows.map((cells, i) => {
    try {
      return cellsPayload({ cells }, columns);
    } catch (err) {
      return fail(400, `${i + 1}-qator: ${err.message}`);
    }
  });
  const result = registerRowsAdd(d.kind, n, rows);
  contentChanged(user, 'create', 'register', `${d.kind}/${n}`, `Ko‘p qator yuklandi: ${result.added} ta, takroriy ${result.duplicates} ta`);
  return { ok: true, ...result };
});

export const DELETE = adminRoute('content', async ({ req, user }) => {
  const batch = new URL(req.url).searchParams.get('batch') ?? '';
  if (!/^[0-9a-f-]{36}$/.test(batch)) fail(400, 'Noto‘g‘ri ma’lumot');
  const removed = registerBatchDelete(batch);
  contentChanged(user, 'delete', 'register', batch, `Yuklangan to‘plam bekor qilindi: ${removed} ta qator`);
  return { ok: true, removed };
});
