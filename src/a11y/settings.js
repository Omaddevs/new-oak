// Maxsus imkoniyatlar sozlamalari: standart qiymatlar, saqlash va <html> ga qo'llash.
// UI'dan mustaqil — main.jsx da render'dan oldin ham chaqiriladi (sahifa "miltillamasligi" uchun).

const KEY = 'oak-a11y-v1';

export const FONT_SCALES = [0.9, 1, 1.1, 1.25, 1.4, 1.6, 1.8, 2];
export const COLOR_MODES = ['default', 'contrast', 'mono', 'dark', 'sepia'];
export const IMAGE_MODES = ['on', 'off', 'gray'];
export const SPACING = [0, 1, 2]; // standart / o'rta / katta
export const FONT_FAMILIES = ['default', 'arial', 'verdana', 'serif'];
export const VOICE_LANGS = ['auto', 'uz', 'ru', 'en'];
export const VOICE_GENDERS = ['female', 'male'];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Ko'rinishga oid sozlamalar (suzuvchi tugmadagi "o'zgartirilgan" belgisi uchun) */
export const VISUAL_DEFAULTS = {
  fontScale: 1,
  color: 'default',
  images: 'on',
  lineSpacing: 0,
  letterSpacing: 0,
  wordSpacing: 0,
  fontFamily: 'default',
  underlineLinks: false,
  highlightHeadings: false,
  highlightInteractive: false,
  alignLeft: false,
  embeds: true,
  noMotion: false,
  focusRing: false,
  keyboardNav: false,
};

export const DEFAULTS = {
  ...VISUAL_DEFAULTS,
  voice: false, // ovozli yordamchi (bosilganda / fokusda o'qish)
  hoverRead: false, // sichqoncha ustida turganda o'qish
  rate: 1,
  voiceLang: 'auto', // 'auto' = matn tiliga qarab
  voiceGender: 'female',
};

const oneOf = (list, v, fallback) => (list.includes(v) ? v : fallback);

/** Standart holat ("Oddiy ko'rinish" ham shunga qaytaradi); animatsiya tizim sozlamasiga mos */
export const freshSettings = () => ({ ...DEFAULTS, noMotion: prefersReducedMotion() });

/** localStorage'dan o'qish — buzilgan yoki eski qiymatlar standartga qaytadi */
export function loadSettings() {
  const base = freshSettings();
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    saved = null;
  }
  if (!saved || typeof saved !== 'object') return base;
  const s = { ...base };
  for (const k of Object.keys(DEFAULTS)) {
    if (typeof saved[k] === typeof DEFAULTS[k]) s[k] = saved[k];
  }
  s.fontScale = oneOf(FONT_SCALES, s.fontScale, 1);
  s.color = oneOf(COLOR_MODES, s.color, 'default');
  s.images = oneOf(IMAGE_MODES, s.images, 'on');
  s.lineSpacing = oneOf(SPACING, s.lineSpacing, 0);
  s.letterSpacing = oneOf(SPACING, s.letterSpacing, 0);
  s.wordSpacing = oneOf(SPACING, s.wordSpacing, 0);
  s.fontFamily = oneOf(FONT_FAMILIES, s.fontFamily, 'default');
  s.voiceLang = oneOf(VOICE_LANGS, s.voiceLang, 'auto');
  s.voiceGender = oneOf(VOICE_GENDERS, s.voiceGender, 'female');
  s.rate = Math.min(2, Math.max(0.5, Number(s.rate) || 1));
  return s;
}

export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private rejim yoki to'lgan xotira — sozlamalar faqat shu sessiyada ishlaydi */
  }
}

/** Biror ko'rinish sozlamasi standartdan farq qiladimi (tugmadagi indikator uchun) */
export function isCustomized(s) {
  return Object.keys(VISUAL_DEFAULTS).some((k) => k !== 'noMotion' && s[k] !== VISUAL_DEFAULTS[k]) || s.voice;
}

const FLAGS = {
  underlineLinks: 'a11y-links',
  highlightHeadings: 'a11y-headings',
  highlightInteractive: 'a11y-interactive',
  alignLeft: 'a11y-left',
  noMotion: 'a11y-no-motion',
  focusRing: 'a11y-focus',
  keyboardNav: 'a11y-kbd',
};

/** Sozlamalarni CSS uchun <html> atributlari va klasslariga aylantiradi */
export function applySettings(s) {
  const html = document.documentElement;
  const set = (name, value, def) => {
    if (value === def) html.removeAttribute(name);
    else html.setAttribute(name, String(value));
  };
  set('data-a11y-color', s.color, 'default');
  set('data-a11y-images', s.images, 'on');
  set('data-a11y-line', s.lineSpacing, 0);
  set('data-a11y-letter', s.letterSpacing, 0);
  set('data-a11y-word', s.wordSpacing, 0);
  set('data-a11y-font', s.fontFamily, 'default');
  html.classList.toggle('a11y-no-embeds', !s.embeds);
  for (const [k, cls] of Object.entries(FLAGS)) html.classList.toggle(cls, !!s[k]);
}
