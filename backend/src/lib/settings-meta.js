// Sayt sozlamalari: har bir kalit seed-data/content.js va src/data/content.js dagi bitta eksportga mos keladi.
export const SETTINGS = [
  { key: 'org', source: 'ORG', group: 'Tashkilot', label: 'Tashkilot ma’lumotlari', desc: 'Nomi, telefon, e-pochta, manzil, ish vaqti — sarlavha va pastki qismda ko‘rinadi' },
  { key: 'socials', source: 'SOCIALS', group: 'Tashkilot', label: 'Ijtimoiy tarmoqlar', desc: 'Sarlavha, pastki qism va “Ijtimoiy tarmoqlar” bloki' },
  { key: 'nav', source: 'NAV', group: 'Menyu', label: 'Asosiy menyu', desc: 'Yuqori menyu, yon menyu va pastki qism ustunlari' },
  { key: 'section_menus', source: 'SECTION_MENUS', group: 'Menyu', label: 'Bo‘lim menyulari', desc: 'Yon panel, yon oyna va sayt xaritasidagi qo‘shimcha bo‘limlar' },
  { key: 'quick_links', source: 'QUICK_LINKS', group: 'Menyu', label: 'Tezkor havolalar', desc: 'Pastki qism va qidiruv oynasidagi tezkor havolalar' },
  { key: 'hero_text', source: 'HERO_TEXT', group: 'Bosh sahifa', label: 'Asosiy banner matni', desc: 'Bosh sahifa sarlavhasi va tavsifi' },
  { key: 'hero_cards', source: 'HERO_CARDS', group: 'Bosh sahifa', label: 'Banner kartalari', desc: 'Banner ostidagi tezkor kartalar' },
  { key: 'hero_platforms', source: 'HERO_PLATFORMS', group: 'Bosh sahifa', label: 'Bizning platformalar', desc: 'Banner chap panelidagi havolalar' },
  { key: 'services', source: 'SERVICES', group: 'Bosh sahifa', label: 'Interaktiv xizmatlar', desc: 'Xizmatlar bloki' },
  { key: 'publications', source: 'PUBLICATIONS', group: 'Bosh sahifa', label: 'Byulleten bloki', desc: 'Muqova va so‘nggi sonlar' },
  { key: 'strategy', source: 'STRATEGY', group: 'Bosh sahifa', label: '“O‘zbekiston — 2030” bloki', desc: 'Strategiya matni va manbasi' },
  { key: 'open_data', source: 'OPEN_DATA', group: 'Bosh sahifa', label: 'Ochiq ma’lumotlar bloki', desc: 'Ochiq ma’lumotlar kartalari' },
  { key: 'stats', source: 'STATS', group: 'Bosh sahifa', label: 'Ko‘rsatkichlar', desc: 'Bosh sahifadagi raqamlar' },
  { key: 'fields', source: 'FIELDS', group: 'Bosh sahifa', label: 'Fan tarmoqlari', desc: 'Shifr, nom va qisqartma' },
  { key: 'partners', source: 'PARTNERS', group: 'Bosh sahifa', label: 'Foydali resurslar', desc: 'Hamkor saytlar logotiplari' },
  { key: 'faq', source: 'FAQ', group: 'Bosh sahifa', label: 'Bosh sahifadagi savol-javoblar', desc: 'Murojaat formasi yonidagi savollar' },
];

export const settingMeta = (key) => SETTINGS.find((s) => s.key === key) ?? null;
