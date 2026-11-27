// Sayt tillari: o'zbek (lotin), o'zbek (kirill), rus, ingliz.
//
// Til sahifa ochilishida bir marta aniqlanadi (?lang= → localStorage → 'uz') va almashtirilganda
// sahifa qayta yuklanadi: bazadan kelgan kontent ochilishda tanlangan tilga keltiriladi.
//
//   t('key', { n: 5 })     — interfeys matni (ui.js)
//   localizeText(s)         — bazadan kelgan bitta matn
//   localizeData(obj)       — bazadan kelgan butun obyekt (havola, ikonka va identifikatorlarga tegmaydi)
import { Children, isValidElement } from 'react';
import { cyrillicToLatin, foldScript, latinToCyrillic } from './translit';
import UI from './ui';

export const LANGS = [
  { code: 'uz', label: 'Özbekça', short: 'ÖZ', html: 'uz', locale: 'uz-Latn-UZ' },
  { code: 'uzc', label: 'Ўзбекча', short: 'ЎЗ', html: 'uz-Cyrl', locale: 'uz-Cyrl-UZ' },
  { code: 'ru', label: 'Русский', short: 'РУ', html: 'ru', locale: 'ru-RU' },
  { code: 'en', label: 'English', short: 'EN', html: 'en', locale: 'en-GB' },
];

const STORE_KEY = 'oak-lang';
const isLang = (c) => LANGS.some((l) => l.code === c);

function detect() {
  if (typeof window === 'undefined') return 'uz';
  try {
    const url = new URL(window.location.href);
    const q = url.searchParams.get('lang');
    if (isLang(q)) {
      localStorage.setItem(STORE_KEY, q);
      // Ulashilgan havoladagi ?lang= saqlanadi, manzil esa toza qoladi
      url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      return q;
    }
    const saved = localStorage.getItem(STORE_KEY);
    if (isLang(saved)) return saved;
  } catch { /* maxfiy rejim: localStorage yo'q */ }
  return 'uz';
}

export const LANG = detect();
export const LANG_INFO = LANGS.find((l) => l.code === LANG);
export const LOCALE = LANG_INFO.locale;



/** Tilni almashtirish: tanlov saqlanadi va sahifa yangi tilda qayta ochiladi */
export function setLang(code) {
  if (!isLang(code) || code === LANG) return;
  try { localStorage.setItem(STORE_KEY, code); } catch { /* saqlanmasa ham ?lang= bilan ochiladi */ }
  document.documentElement.classList.add('is-lang-switching');
  const url = new URL(window.location.href);
  url.searchParams.set('lang', code);
  // Qisqa so'nish animatsiyasidan keyin
  setTimeout(() => window.location.replace(url.toString()), 140);
}

// ---------- Interfeys matnlari ----------
const pick = (entry) => {
  if (entry == null) return undefined;
  if (typeof entry !== 'object' || Array.isArray(entry)) return entry;
  if (LANG in entry) return entry[LANG];
  if (LANG === 'uzc') {
    // Ichma-ich ro'yxatlar ham (masalan [savol, javob] juftliklari)
    const deep = (v) => (Array.isArray(v) ? v.map(deep) : latinToCyrillic(v));
    return deep(entry.uz);
  }
  return entry.uz;
};

const cache = new Map();

// Admin panelda o'zgartirilgan matnlar ({ kalit: { uz, ru, en } }). Joriy tilda bo'sh bo'lsa — standart matn
let overrides = {};
const isEmpty = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
function pickOverride(entry) {
  if (!entry || typeof entry !== 'object') return undefined;
  const v = entry[LANG === 'uzc' ? 'uz' : LANG];
  if (isEmpty(v)) return undefined;
  if (LANG !== 'uzc') return v;
  const deep = (x) => (Array.isArray(x) ? x.map(deep) : latinToCyrillic(x));
  return deep(v);
}

/** Bazadan kelgan matnlar (remote.js). Kesh tozalanadi: keyingi t() yangi matnni oladi */
export function setTextOverrides(map) {
  overrides = map && typeof map === 'object' ? map : {};
  cache.clear();
}

const lookup = (key) => {
  if (!cache.has(key)) cache.set(key, pickOverride(overrides[key]) ?? pick(UI[key]));
  return cache.get(key);
};

/**
 * Interfeys matni. {nom} o'rniga vars qiymati qo'yiladi. Qiymatlardan biri React element bo'lsa
 * (masalan <b>{n}</b>) natija React bolalar massivi bo'ladi.
 */
export function t(key, vars) {
  const value = lookup(key);
  if (value === undefined) {
    if (import.meta.env?.DEV) console.warn(`[i18n] tarjima yo'q: ${key}`);
    return key;
  }
  if (!vars || typeof value !== 'string') return value;
  const parts = value.split(/\{(\w+)\}/);
  if (!Object.values(vars).some(isValidElement)) {
    return parts.map((p, i) => (i % 2 ? String(vars[p] ?? '') : p)).join('');
  }
  return Children.toArray(parts.map((p, i) => (i % 2 ? vars[p] : p)).filter((p) => p !== ''));
}

// HTML hujjat tili, sarlavha va tavsif ochilishdayoq tanlangan tilda
if (typeof document !== 'undefined') {
  const root = document.documentElement;
  root.lang = LANG_INFO.html;
  root.dataset.lang = LANG;
  document.title = `${t('site.name')} | ${t('site.abbr')}`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('site.description'));
}

// ---------- Sana va son ----------
/** "31.10.2026" → "31 oktyabr, 2026" | "31 октября 2026" | "31 October 2026" */
export function formatDate(d) {
  if (!d) return '';
  const [day, month, year] = String(d).split('.');
  const name = t('months')[Number(month) - 1];
  if (!name) return d;
  return t('dateFormat', { d: Number(day), m: name, y: year });
}

/** 950 → "950", 1250 → "1,3 ming" | "1,3 тыс." | "1.3K" */
export function formatCount(n) {
  if (n < 1000) return String(n);
  const [value, unit] = n < 1e6 ? [n / 1e3, t('count.k')] : [n / 1e6, t('count.m')];
  const num = value.toFixed(1).replace(/\.0$/, '');
  return LANG === 'en' ? `${num}${unit}` : `${num.replace('.', ',')} ${unit}`;
}

export const formatNumber = (n) => Number(n).toLocaleString(LANG === 'en' ? 'en-US' : 'ru-RU');

// ---------- Bazadan kelgan kontent ----------
let DICT = new Map();
let PATTERNS = [];

/** Lug'at kaliti: yozuv, harf kattaligi, apostrof va bo'shliqlardan qat'i nazar bir xil */
const keyOf = (s) => foldScript(s).replace(/[«»“”„"]/g, '"').replace(/\s+/g, ' ').trim();

/** Rus/ingliz tilida bazadagi matnlar lug'ati. Kontent yuklanishidan oldin chaqiriladi */
export async function initI18n() {
  if (LANG !== 'ru' && LANG !== 'en') return;
  const mod = LANG === 'ru' ? await import('./content.ru.js') : await import('./content.en.js');
  DICT = new Map(Object.entries(mod.default).map(([k, v]) => [keyOf(k), v]));
  PATTERNS = mod.PATTERNS ?? [];
}

/** Bazadagi bitta matn → joriy til */
export function localizeText(s) {
  if (typeof s !== 'string' || !s.trim()) return s;
  if (LANG === 'uz') return cyrillicToLatin(s);
  if (LANG === 'uzc') return latinToCyrillic(s);
  const hit = DICT.get(keyOf(s));
  if (hit !== undefined) return hit;
  const latin = cyrillicToLatin(s);
  for (const [re, to] of PATTERNS) {
    if (re.test(latin)) return latin.replace(re, to);
  }
  // Tarjimasi yo'q (yangilik matni, hujjat va h.k.) — asl o'zbekcha, lotin yozuvida
  return latin;
}

// Qiymati matn emas, manzil yoki identifikator bo'lgan maydonlar
const SKIP_KEYS = new Set([
  'href', 'src', 'url', 'image', 'images', 'img', 'poster', 'youtube', 'icon', 'id', 'slug', 'mapEmbed', 'email',
  'phone', 'phones', 'phoneHref', 'trustPhone', 'trustPhoneHref', 'fax', 'cover', 'logo', 'site', 'allHref', 'more',
  'contactUrl', 'leadHref', 'color', 'type', 'tone', 'status', 'tag', 'list', 'align', 'oakId', 'code', 'degree',
  'date', 'updated', 'duration', 'photo', 'notes_src', 'source_url', 'public_id', 'views', 'likes', 'stored', 'mime',
]);

/** Obyekt/massivdagi barcha matnlarni joriy tilga keltiradi (yangi nusxa qaytaradi) */
export function localizeData(value, key) {
  // Maydon nomi noma'lum bo'lsa ham manzil o'zgarmasin ("notes": "/pages/...png" kirillda "/пагес/" bo'lib qolardi)
  if (typeof value === 'string') return SKIP_KEYS.has(key) || /^(\/|https?:\/\/)\S*$/.test(value) ? value : localizeText(value);
  if (Array.isArray(value)) return value.map((v) => localizeData(v, key));
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (k.startsWith('_')) { out[k] = v; continue; }
    if (k === 'kind' && typeof v === 'string') {
      // 'image', 'link' — identifikator; 'Qonun', 'Farmon' — ko'rinadigan tur nomi
      if (/^[a-z_-]+$/.test(v)) { out[k] = v; continue; }
      out._kind = v;
    }
    if (k === 'label' || k === 'title') out[`_${k}`] = v; // asl nomi: turini aniqlash uchun
    out[k] = localizeData(v, k);
  }
  return out;
}

// ---------- Qidiruv ----------
const FOLD_CYR = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ç', ш: 'ş', щ: 'ş', ъ: '\'',
  ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'ö', қ: 'q', ғ: 'ğ', ҳ: 'h',
};
const FOLD_APOS = '‘’ʻʼ`´\'';

/**
 * Qidiruv uchun matnni bir xil ko'rinishga keltiradi (kirill → lotin, eski alifbo → yangi, kichik harf,
 * apostroflar bitta). idx[k] — natijadagi k-belgining asl matndagi o'rni (topilganini ajratib ko'rsatish uchun).
 */
export function foldMap(input = '') {
  const s = String(input);
  let text = '';
  const idx = [];
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i].toLowerCase();
    const n = s[i + 1]?.toLowerCase();
    let out;
    let step = 1;
    if ((c === 'o' || c === 'g') && n && FOLD_APOS.includes(n)) { out = c === 'o' ? 'ö' : 'ğ'; step = 2; }
    else if ((c === 's' || c === 'c') && n === 'h') { out = c === 's' ? 'ş' : 'ç'; step = 2; }
    else if (FOLD_APOS.includes(c)) out = '\'';
    else if (/\s/.test(c)) { if (!text || text.endsWith(' ')) continue; out = ' '; }
    else out = FOLD_CYR[c] ?? c;
    for (const ch of out) { text += ch; idx.push(i); }
    i += step - 1;
  }
  if (text.endsWith(' ')) { text = text.slice(0, -1); idx.pop(); }
  return { text, idx };
}

/** Qidiruv uchun: har qanday yozuv va tildagi matn bir xil ko'rinishga keladi */
export const foldSearch = (s = '') => foldMap(s).text;
