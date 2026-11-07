// Admin panelidan keladigan e'lon, material va reestr qatorlarini tekshirish.
import { ELON_LISTS } from './archive';
import { assertSafeUrls, fail, isIsoDate, str } from './http';

const MAX_ITEMS = 200;
const statusOf = (v) => (v === 'draft' ? 'draft' : 'published');

function failIf(errors) {
  if (Object.keys(errors).length) fail(400, 'Belgilangan maydonlarni to‘ldiring', errors);
}

export function elonPayload(d) {
  const p = {
    list: Number(d.list),
    status: statusOf(d.status),
    date: str(d.date, 10),
    title: str(d.title, 1000),
    generalTitle: str(d.generalTitle, 300),
    fields: (Array.isArray(d.fields) ? d.fields : []).slice(0, MAX_ITEMS)
      .map((f) => ({ label: str(f?.label, 500), value: str(f?.value, 5000) }))
      .filter((f) => f.label || f.value),
    sections: (Array.isArray(d.sections) ? d.sections : []).slice(0, MAX_ITEMS)
      .map((s) => ({
        title: str(s?.title, 500),
        paragraphs: (Array.isArray(s?.paragraphs) ? s.paragraphs : []).slice(0, 2000).map((t) => str(t, 20000)).filter(Boolean),
      }))
      .filter((s) => s.title || s.paragraphs.length),
  };
  const errors = {};
  if (!ELON_LISTS.includes(p.list)) errors.list = true;
  if (p.title.length < 3) errors.title = true;
  if (!isIsoDate(p.date)) errors.date = true;
  failIf(errors);
  return p;
}

export function materialPayload(d) {
  if (!Array.isArray(d.blocks)) fail(400, 'Noto‘g‘ri ma’lumot');
  assertSafeUrls(d.blocks);
  const p = {
    status: statusOf(d.status),
    date: str(d.date, 10),
    title: str(d.title, 1000),
    blocks: d.blocks,
  };
  const errors = {};
  if (p.title.length < 3) errors.title = true;
  if (p.date && !isIsoDate(p.date)) errors.date = true;
  failIf(errors);
  return p;
}

/** Reestr qatori: ustunlar soni jadvalniki bilan bir xil */
export function cellsPayload(d, columns) {
  if (!Array.isArray(d.cells) || d.cells.length !== columns.length) fail(400, 'Noto‘g‘ri ma’lumot');
  const cells = d.cells.map((c) => str(c, 5000));
  if (!cells.some(Boolean)) fail(400, 'Kamida bitta katakni to‘ldiring');
  return cells;
}
