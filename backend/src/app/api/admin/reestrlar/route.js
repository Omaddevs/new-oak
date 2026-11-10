import { REGISTER_KINDS, registerColumns, registerPage, registerRowSave, registerStats } from '@/lib/archive';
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
  const n = target(kind, sp.get('n'));
  // c2=DSc&c3=Tibbiyot fanlari: ustun bo'yicha aniq filtr
  const cols = {};
  for (const [k, v] of sp) if (/^c\d$/.test(k) && v) cols[k.slice(1)] = v.slice(0, 300);
  const data = registerPage(kind, n, { q: sp.get('q') ?? '', page, withIds: true, size, cols });
  if (!data) fail(404, 'Reestr topilmadi');
  if (sp.get('stats') === '1') data.stats = registerStats(kind, n);
  return data;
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
