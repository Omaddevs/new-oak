// Ilmiy kengashlar tafsiloti: public/data/ilmiy-kengash dagi JSON fayllar.
//   kengashlar.json — ro'yxat: id, c (shifr), d (DSc/PhD), y (yo'nalish), f (fan tarmoqlari), i (muassasa), n, sp
//   azolar.json     — { id: [a'zo ismlari] } (a'zo familiyasi bo'yicha qidiruv)
//   kengash/<id>.json — bitta kengash: sp, m (a'zolar), sem (seminarlar), once, q (qaror raqami)
import { useEffect, useState } from 'react';
import { foldSearch, localizeText } from '../../i18n';

const BASE = '/data/ilmiy-kengash';
export const LIST_URL = `${BASE}/kengashlar.json`;
export const MEMBERS_URL = `${BASE}/azolar.json`;
export const councilUrl = (id) => `${BASE}/kengash/${encodeURIComponent(id)}.json`;

const cache = new Map();
function load(url) {
  if (!cache.has(url)) {
    const p = fetch(url, { headers: { Accept: 'application/json' } }).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    p.catch(() => cache.delete(url)); // xato keshda qolmasin: qayta urinish yangidan yuklaydi
    cache.set(url, p);
  }
  return cache.get(url);
}

/** JSON faylni yuklaydi (keshlanadi). url = null — yuklamaydi */
export function useJson(url) {
  const [state, setState] = useState({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!url) return undefined;
    let alive = true;
    load(url).then(
      (data) => alive && setState({ url, data }),
      () => alive && setState({ url, error: true }),
    );
    return () => { alive = false; };
  }, [url, attempt]);
  const cur = state.url === url ? state : {};
  return { data: cur.data, error: cur.error, retry: () => { setState({}); setAttempt((n) => n + 1); } };
}

// ---------- Fan tarmoqlari va yo'nalishlar ----------
export const FAN = {
  fm: 'Физика-математика фанлари', k: 'Кимё фанлари', b: 'Биология фанлари', gm: 'Геология-минералогия фанлари',
  t: 'Техника фанлари', qx: 'Қишлоқ хўжалиги фанлари', gr: 'География фанлари', far: 'Фармацевтика фанлари',
  v: 'Ветеринария фанлари', tar: 'Тарих фанлари', i: 'Иқтисодиёт фанлари', f: 'Фалсафа фанлари',
  yu: 'Юридик фанлар', ped: 'Педагогика фанлари', san: 'Санъатшунослик фанлари', a: 'Архитектура',
  p: 'Психология фанлари', s: 'Социология фанлари', ss: 'Сиёсий фанлар', isl: 'Исломшунослик фанлари',
  tib: 'Тиббиёт фанлари',
};
export const fanName = (f) => localizeText(FAN[f] ?? f);

/** Sahifa manzili → yo'nalish */
const DIRECTION = {
  'aniq-va-tabiiy-fanlar-yonalishi': 'aniq',
  'ijtimoiy-gumanitar-fanlar-yonalishi': 'ijtimoiy',
  'tibbiyot-fanlari-yonalishi': 'tibbiyot',
};
export const directionOf = (pathname) => DIRECTION[pathname.replace(/^\/+|\/+$/g, '')] ?? null;

// ---------- Shifrlarni solishtirish ----------
// Saytdagi shifrlarda kirill harflari aralashgan (К/Т, Qх, В/Qx), bo'shliq va ".М" qo'shimchasi bor.
const LOOKALIKE = { а: 'a', в: 'b', е: 'e', к: 'k', м: 'm', н: 'h', о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x' };
const codeKey = (s) => String(s).toLowerCase().replace(/[авекмнорстух]/g, (c) => LOOKALIKE[c]).replace(/[^a-z0-9]/g, '');
const fullCode = (x) => `${x.d}.${x.c}`;
/** "DSc.03/2025.27.12.FM.01.04.М" → "03|01|04": muassasa raqami va kengash tartib raqami */
const tailOf = (code) => {
  const m = String(code).replace(/\s/g, '').match(/^(?:DSc|PhD)\.(\d+)\/.*?(\d+)\.(\d+)(?:\.[MМ])?$/i);
  return m ? m.slice(1).join('|') : null;
};
const numOf = (code) => tailOf(code)?.split('|')[0] ?? null;
const orgKey = (s) => foldSearch(s ?? '').replace(/[^a-z0-9çşöğ]/g, '');

/**
 * Sahifadagi shifrlarni tafsilot fayllari bilan bog'laydi.
 *   1) shifr bir xil (kirill/lotin harflari, bo'shliq va ".M" farqi hisobga olinmaydi);
 *   2) muassasa bir xil va tartib raqami mos (hujjatdagi shifr keyin o'zgargan, masalan sana yoki daraja).
 * extra — tafsiloti bor, lekin sahifadagi ro'yxatda yo'q kengashlar (shu yo'nalishdan).
 */
export function linkCouncils(items, list, direction) {
  const link = new Map();
  if (!list) return { link, extra: [] };
  const byKey = new Map(list.map((x) => [codeKey(fullCode(x)), x]));
  const used = new Set();
  const take = (code, x) => { link.set(code, x); used.add(x.id); };
  const pending = [];
  for (const it of items) {
    const k = codeKey(it.code);
    const x = byKey.get(k) ?? byKey.get(`${k}m`) ?? (k.endsWith('m') ? byKey.get(k.slice(0, -1)) : undefined);
    if (x && !used.has(x.id)) take(it.code, x);
    else pending.push(it);
  }
  for (const it of pending) {
    const org = orgKey(it.org);
    const num = numOf(it.code);
    const cands = list.filter((x) => !used.has(x.id) && numOf(fullCode(x)) === num
      && (orgKey(localizeText(x.i)) === org || orgKey(x.i) === org));
    const x = cands.find((c) => tailOf(fullCode(c)) === tailOf(it.code)) ?? (cands.length === 1 ? cands[0] : null);
    if (x) take(it.code, x);
  }
  const extra = direction ? list.filter((x) => x.y === direction && !used.has(x.id)) : [];
  return { link, extra };
}

// ---------- Ko'rsatkichlar ----------
/** [kalit, st massividagi o'rni]. st: shogirdlar, tijorat, e'tirof, Xirsh, jami, 2022–2025, xalqaro baza, Q1/Q2 */
export const STATS = [
  ['h', 3], ['jami', 4], ['yangi', 5], ['baza', 6], ['q', 7], ['shogird', 0], ['tijorat', 1], ['etirof', 2],
];
export const ROLES = ['chair', 'deputy', 'secretary'];

/** Qaror sanasi shifrdan: "06/2025.27.12.Tib..." → "27.12.2025" */
export const decisionDate = (c) => {
  const m = String(c).match(/(\d{4})\.(\d\d)\.(\d\d)/);
  return m ? `${m[2]}.${m[3]}.${m[1]}` : '';
};

/** Ism bosh harflari: "Курбанов Равшанбек Давлетович" → "КР" (joriy yozuvda) */
export const initials = (name) => localizeText(name).split(/\s+/).filter(Boolean).slice(0, 2)
  .map((w) => w[0]).join('').toUpperCase();

// ---------- Saytning umumiy qidiruvi uchun ----------
const PAGE_OF = Object.fromEntries(Object.entries(DIRECTION).map(([slug, dir]) => [dir, slug]));
/** Kengash tafsiloti manzili: /aniq-va-tabiiy-fanlar-yonalishi?kengash=<id> */
export const councilHref = (x) => `/${PAGE_OF[x.y] ?? ''}?kengash=${x.id}`;

/** Qidiruv indeksi: muassasa, shifr, ixtisosliklar va a'zolar (members bo'lmasa — a'zosiz) */
export function councilIndex(list, members) {
  return (list ?? []).map((x) => {
    const org = localizeText(x.i);
    const code = `${x.d}.${x.c}`;
    return {
      x, org, code,
      _h: foldSearch(`${org} ${code} ${x.sp.join(' ')}`),
      _c: codeKey(code),
      names: (members?.[x.id] ?? []).map((n) => [localizeText(n), foldSearch(n)]),
    };
  });
}

/**
 * Umumiy qidiruv: barcha so'zlar muassasa/shifr/ixtisoslikda yoki bitta a'zoning ismida topilishi kerak.
 * Natija: [{ x, org, code, members: [topilgan a'zolar], score }]
 */
export function searchCouncils(index, query, limit = 6) {
  const q = foldSearch(query.trim());
  if (q.length < 2) return [];
  const words = q.split(' ').filter(Boolean);
  const qCode = codeKey(query);
  const out = [];
  for (const it of index) {
    let score = 0;
    let found = [];
    if (qCode.length >= 4 && /\d/.test(qCode) && it._c.includes(qCode)) score = 100;
    else if (words.every((w) => it._h.includes(w))) score = it._h.startsWith(q) ? 80 : 50;
    if (q.length >= 3) {
      found = it.names.filter(([, n]) => words.every((w) => n.includes(w))).map(([n]) => n);
      if (!score && found.length) score = 40;
    }
    if (score) out.push({ x: it.x, org: it.org, code: it.code, members: found, score });
  }
  return out.sort((a, b) => b.score - a.score || a.org.localeCompare(b.org)).slice(0, limit);
}
