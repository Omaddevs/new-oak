import { REGISTER_KINDS, registerColumns, registerPage, registerRowSave } from '@/lib/archive';
import { cellsPayload } from '@/lib/archive-payload';
import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, pageParams, readJson } from '@/lib/http';

/** Saytdagi "Davlat xizmatlari reestri" sahifasidan reestr nomlari */
function catalog() {
  const row = getDb().prepare("SELECT data FROM pages WHERE slug = 'davlat-xizmatlari-reestri'").get();
  const names = {};
  for (const block of (row ? JSON.parse(row.data).blocks : []) ?? []) {
    for (const item of block.items ?? []) {
      for (const link of item.links ?? []) {
        const m = String(link.href).match(/open-data-([a-z]+)\/(\d)/);
        if (m) names[`${m[1]}/${m[2]}`] = `${item.title}: ${link.action}`;
      }
    }
  }
  return getDb().prepare('SELECT kind, n, (SELECT COUNT(*) FROM register_rows r WHERE r.kind = g.kind AND r.n = g.n) AS rows FROM registers g ORDER BY kind, n').all()
    .map((r) => ({ kind: r.kind, n: r.n, rows: r.rows, title: names[`${r.kind}/${r.n}`] ?? `${r.kind} ${r.n}` }));
}

const target = (kind, n) => {
  const num = Number(n);
  if (!REGISTER_KINDS.includes(kind) || ![1, 2, 3, 4].includes(num)) fail(404, 'Reestr topilmadi');
  return num;
};

export const GET = adminRoute('content', async ({ req }) => {
  const { sp, page, size } = pageParams(req, 20);
  const kind = sp.get('kind');
  if (!kind) return { catalog: catalog() };
  const data = registerPage(kind, target(kind, sp.get('n')), { q: sp.get('q') ?? '', page, withIds: true, size });
  return data ?? fail(404, 'Reestr topilmadi');
});

export const POST = adminRoute('content', async ({ req, user }) => {
  const d = await readJson(req);
  const n = target(d.kind, d.n);
  const columns = registerColumns(d.kind, n) ?? fail(404, 'Reestr topilmadi');
  const cells = cellsPayload(d, columns);
  const id = registerRowSave(null, d.kind, n, cells);
  contentChanged(user, 'create', 'register', id, `${d.kind}/${n}: ${cells.join(' | ')}`);
  return { ok: true, id: Number(id) };
});
