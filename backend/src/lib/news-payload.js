import { fail, isIsoDate, safeUrlOrFail, str } from './http';

const LIMIT_PARAGRAPHS = 500;

/** Yangilik formasini tekshirish. Xatolar maydon nomi bilan qaytadi — forma ularni belgilaydi */
export function newsPayload(d) {
  const body = (Array.isArray(d.body) ? d.body : [])
    .map((p) => str(p, 20000))
    .filter(Boolean)
    .slice(0, LIMIT_PARAGRAPHS);
  const images = (Array.isArray(d.images) ? d.images : [])
    .map((u) => safeUrlOrFail(u, 'Rasm manzili'))
    .filter(Boolean)
    .slice(0, 100);

  const p = {
    type: d.type === 'elon' ? 'elon' : 'yangilik',
    status: d.status === 'draft' ? 'draft' : 'published',
    title: str(d.title, 500),
    excerpt: str(d.excerpt, 2000),
    date: str(d.date, 10),
    image: safeUrlOrFail(d.image, 'Rasm manzili') || null,
    source_url: safeUrlOrFail(d.source_url, 'Manba havolasi') || null,
    body: JSON.stringify(body),
    images: JSON.stringify(images),
  };

  const errors = {};
  if (p.title.length < 3) errors.title = true;
  if (p.excerpt.length < 3) errors.excerpt = true;
  if (!isIsoDate(p.date)) errors.date = true;
  // Matn ham, manba ham bo'lmasa yangilik sahifasida o'qiladigan narsa qolmaydi
  if (p.status === 'published' && !body.length && !p.source_url) errors.body = true;
  if (Object.keys(errors).length) {
    fail(400, errors.body && Object.keys(errors).length === 1
      ? 'Matnni yozing yoki manba havolasini kiriting'
      : 'Belgilangan maydonlarni to‘ldiring', errors);
  }
  return p;
}
