// Ichki ma'lumot sahifalari. Kalit — URL slug'i, masalan /faoliyatning-huquqiy-asoslari.
// Saytda saqlanmaydi: ochilishda remote.js bazadan to'ldiradi.
// `plain: true` — sahifa umumiy oq kartasiz chiqadi (bloklarning o'zi karta bo'lsa)
export const PAGES = {};

/** Slug bo'yicha sahifa */
export const getPage = (slug) => (Object.hasOwn(PAGES, slug) ? PAGES[slug] : null);

/** Sahifaning ichki manzili: '/faoliyatning-huquqiy-asoslari' */
export const pageHref = (slug) => `/${slug}`;

/** Eski oak.uz raqami bo'yicha slug (masalan 16 -> 'faoliyatning-huquqiy-asoslari') */
export const slugByOakId = (id) =>
  Object.keys(PAGES).find((k) => String(PAGES[k].oakId) === String(id)) ?? null;
