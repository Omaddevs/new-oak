import { assertSafeUrls, fail, str } from './http';

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Saytning o'z yo'llari: bunday manzilli sahifa ularni yopib qo'ymasin
export const RESERVED_SLUGS = new Set([
  'yangiliklar', 'himoya-elonlari', 'mediateka', 'muhokamalar-forumi', 'boglanish', 'contact', 'corruption',
  'pages', 'map', 'material', 'admin', 'api', 'uploads', 'site-assets', 'oak-fayl', 'ochiq-malumotlar', '_next',
]);

/** Sahifa ma'lumotini tekshirish: sayt InfoPage'i kutgan shaklda bo'lishi shart */
export function pagePayload(body) {
  const data = body.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail(400, 'Sahifa ma’lumoti noto‘g‘ri');
  data.title = str(data.title, 300);
  data.section = str(data.section, 200);
  const errors = {};
  if (data.title.length < 2) errors.title = true;
  if (!data.section) errors.section = true;
  if (!Array.isArray(data.blocks)) fail(400, 'Bloklar ro‘yxati noto‘g‘ri');
  if (data.blocks.some((b) => !b || typeof b !== 'object' || typeof b.type !== 'string')) {
    fail(400, 'Har bir blokda “type” maydoni bo‘lishi kerak');
  }
  // Bo'linma identifikatori sahifa ichidagi havola (#id) bo'ladi
  const unitIds = data.blocks.filter((b) => b.type === 'unit').map((b) => b.id);
  if (unitIds.some((id) => typeof id !== 'string' || !SLUG.test(id))) {
    fail(400, 'Bo‘linma identifikatori faqat lotin kichik harflari, raqam va chiziqchadan iborat bo‘lsin (masalan: kadrlar-bolimi)');
  }
  if (new Set(unitIds).size !== unitIds.length) fail(400, 'Bo‘linmalar identifikatori takrorlanmasligi kerak');
  if (Object.keys(errors).length) fail(400, 'Belgilangan maydonlarni to‘ldiring', errors);
  assertSafeUrls(data);
  return { data, status: body.status === 'draft' ? 'draft' : 'published' };
}
