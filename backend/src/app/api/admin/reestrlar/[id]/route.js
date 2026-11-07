import { registerColumns, registerRowDelete, registerRowSave } from '@/lib/archive';
import { cellsPayload } from '@/lib/archive-payload';
import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson } from '@/lib/http';

const find = (id) => getDb().prepare('SELECT * FROM register_rows WHERE id = ?').get(id) ?? fail(404, 'Qator topilmadi');

export const PUT = adminRoute('content', async ({ req, user, params }) => {
  const row = find(params.id);
  const cells = cellsPayload(await readJson(req), registerColumns(row.kind, row.n) ?? []);
  registerRowSave(row.id, row.kind, row.n, cells);
  contentChanged(user, 'update', 'register', row.id, `${row.kind}/${row.n}: ${cells.join(' | ')}`);
  return { ok: true };
});

export const DELETE = adminRoute('content', async ({ user, params }) => {
  const row = find(params.id);
  registerRowDelete(row);
  contentChanged(user, 'delete', 'register', row.id, `${row.kind}/${row.n}: ${JSON.parse(row.cells).join(' | ')}`);
  return { ok: true };
});
