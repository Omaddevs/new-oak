import { fail, isIsoDate, safeUrlOrFail, str } from './http';
import { PRESS_LIST_IDS } from './press-lists';

export function pressPayload(d) {
  const p = {
    list: Number(d.list),
    status: d.status === 'draft' ? 'draft' : 'published',
    date: str(d.date, 10),
    title: str(d.title, 1000),
    text: str(d.text, 5000),
    href: safeUrlOrFail(d.href, 'Havola'),
    img: safeUrlOrFail(d.img, 'Rasm manzili') || null,
  };
  const errors = {};
  if (!PRESS_LIST_IDS.includes(p.list)) errors.list = true;
  if (p.title.length < 3) errors.title = true;
  if (!isIsoDate(p.date)) errors.date = true;
  if (!p.href) errors.href = true;
  if (Object.keys(errors).length) fail(400, 'Belgilangan maydonlarni to‘ldiring', errors);
  return p;
}
