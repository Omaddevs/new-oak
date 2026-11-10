// Sayt sozlamalari: har bir kalit seed-data/content.js va src/data/content.js dagi bitta eksportga mos keladi.
export const SETTINGS = [
  { key: 'org', source: 'ORG', group: 'Taşkilot', label: 'Taşkilot ma’lumotlari', desc: 'Nomi, telefon, e-poçta, manzil, iş vaqti — sarlavha va pastki qismda körinadi' },
  { key: 'socials', source: 'SOCIALS', group: 'Taşkilot', label: 'Ijtimoiy tarmoqlar', desc: 'Sarlavha, pastki qism va “Ijtimoiy tarmoqlar” bloki' },
  { key: 'nav', source: 'NAV', group: 'Menyu', label: 'Asosiy menyu', desc: 'Yuqori menyu, yon menyu va pastki qism ustunlari' },
  { key: 'section_menus', source: 'SECTION_MENUS', group: 'Menyu', label: 'Bölim menyulari', desc: 'Yon panel, yon oyna va sayt xaritasidagi qöşimça bölimlar' },
  { key: 'quick_links', source: 'QUICK_LINKS', group: 'Menyu', label: 'Tezkor havolalar', desc: 'Pastki qism va qidiruv oynasidagi tezkor havolalar' },
  { key: 'hero_text', source: 'HERO_TEXT', group: 'Boş sahifa', label: 'Asosiy banner matni', desc: 'Boş sahifa sarlavhasi va tavsifi' },
  { key: 'hero_cards', source: 'HERO_CARDS', group: 'Boş sahifa', label: 'Banner kartalari', desc: 'Banner ostidagi tezkor kartalar' },
  { key: 'hero_platforms', source: 'HERO_PLATFORMS', group: 'Boş sahifa', label: 'Bizning platformalar', desc: 'Banner çap panelidagi havolalar' },
  { key: 'services', source: 'SERVICES', group: 'Boş sahifa', label: 'Interaktiv xizmatlar', desc: 'Xizmatlar bloki' },
  { key: 'publications', source: 'PUBLICATIONS', group: 'Boş sahifa', label: 'Byulleten bloki', desc: 'Muqova va sönggi sonlar' },
  { key: 'strategy', source: 'STRATEGY', group: 'Boş sahifa', label: '“Özbekiston — 2030” bloki', desc: 'Strategiya matni va manbasi' },
  { key: 'open_data', source: 'OPEN_DATA', group: 'Boş sahifa', label: 'Oçiq ma’lumotlar bloki', desc: 'Oçiq ma’lumotlar kartalari' },
  { key: 'stats', source: 'STATS', group: 'Boş sahifa', label: 'Körsatkiçlar', desc: 'Boş sahifadagi raqamlar' },
  { key: 'fields', source: 'FIELDS', group: 'Boş sahifa', label: 'Fan tarmoqlari', desc: 'Şifr, nom va qisqartma' },
  { key: 'partners', source: 'PARTNERS', group: 'Boş sahifa', label: 'Foydali resurslar', desc: 'Hamkor saytlar logotiplari' },
  { key: 'faq', source: 'FAQ', group: 'Boş sahifa', label: 'Boş sahifadagi savol-javoblar', desc: 'Murojaat formasi yonidagi savollar' },
];

export const settingMeta = (key) => SETTINGS.find((s) => s.key === key) ?? null;
