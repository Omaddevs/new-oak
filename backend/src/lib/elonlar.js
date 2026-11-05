// Himoya e'lonlari: oak.uz/page/{list} ro'yxatini (1000+ e'lon, har kuni yangilanadi) server orqali o'qib,
// tuzilgan ma'lumotga aylantiradi. Brauzer oak.uz ga to'g'ridan-to'g'ri murojaat qila olmaydi (CORS).

const OAK = 'https://oak.uz';
export const LISTS = new Set(['8', '31']); // ruxsat etilgan ro'yxatlar: /page/8, /page/31
const TTL = 10 * 60 * 1000; // 10 daqiqa
const CACHE_SIZE = 300;
const TIMEOUT = 15000;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', ndash: '–', mdash: '—', hellip: '…', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’' };
export const decode = (s) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e.toLowerCase()] ?? m;
  });
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** HTML → matn qatorlari */
const linesOf = (html) => html
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|div|li)>/gi, '\n')
  .split('\n')
  .map(text)
  .filter(Boolean);

/** Matn qatorlari: "Ilmiy rahbar: F.I.Sh." → { label, value } */
function fieldsOf(lines) {
  const fields = [];
  for (const line of lines) {
    const i = line.indexOf(':');
    // "Label: value" — label qisqa bo'lsa; aks holda oldingi maydon davomi yoki oddiy matn
    if (i > 0 && i < 180) fields.push({ label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() });
    else if (fields.length) fields[fields.length - 1].value += ` ${line}`;
    else fields.push({ label: '', value: line });
  }
  return fields;
}

const parseBody = (html) => fieldsOf(linesOf(html));

const degreeOf = (title) => (/\bDSc\b|фан доктори/i.test(title) ? 'DSc' : /\bPhD\b|фалсафа доктори/i.test(title) ? 'PhD' : '');

/** "Сапарбаев Сурож Рустамовичнинг фалсафа доктори..." → "Сапарбаев Сурож Рустамович" */
const personOf = (title) => title.match(/^(.{5,80}?)(?:нинг|ning)\s/i)?.[1].trim() ?? '';

export function parseList(html) {
  const items = [];
  const re = /<div class="post--item post--title-larger">([\s\S]*?)<div class="post--action/g;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const block = m[1];
    const date = block.match(/<ul class="nav meta">[\s\S]*?<a[^>]*>([^<]*)<\/a>/)?.[1].trim() ?? '';
    const link = block.match(/<a href="([^"]+)" class="btn-link">([\s\S]*?)<\/a>/);
    if (!link) continue;
    const href = link[1];
    const title = text(link[2]);
    const body = block.match(/<div class="post--content">([\s\S]*)$/)?.[1] ?? '';
    items.push({
      id: href.match(/\/pages\/(\d+)/)?.[1] ?? href,
      date,
      title,
      person: personOf(title),
      degree: degreeOf(title),
      href,
      fields: parseBody(body),
    });
  }
  const nums = [...html.matchAll(/[?&]page=(\d+)/g)].map((x) => Number(x[1]));
  return { items, lastPage: Math.max(1, ...nums) };
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const END = '\u0001'; // <strong> tugagan joy: bo'lim sarlavhasini matndan ajratish uchun

/** E'lon sahifasi → tuzilgan ma'lumot. Himoya e'lonlari ro'yxatiga tegishli bo'lmasa — null. */
export function parseDetail(html, id) {
  const crumb = html.match(/<ul class="breadcrumb">([\s\S]*?)<\/ul>/)?.[1] ?? '';
  const list = crumb.match(/\/page\/(\d+)"/)?.[1];
  if (!LISTS.has(list)) return null;

  const start = html.indexOf('id="print"');
  const end = html.indexOf('function printDiv', start);
  if (start < 0 || end < 0) return null;

  const active = text(crumb.match(/<li class="active">([\s\S]*?)<\/li>/)?.[1] ?? '');
  const [, title, date] = active.match(/^(.*?)\s*\((\d{2}\.\d{2}\.\d{4})\)$/) ?? [null, active, ''];

  const body = html.slice(html.indexOf('>', start) + 1, end).replace(/<script[\s\S]*$/i, '').replace(/<\/strong>/gi, END);
  const clean = (s) => s.replaceAll(END, '').replace(/\s+/g, ' ').trim();

  // Bo'limlar tartib bilan keladi (I, II, ...): matn ichidagi tasodifiy "I." sarlavha deb olinmaydi
  const sections = [];
  const head = [];
  for (const line of linesOf(body)) {
    const next = ROMAN[sections.length];
    const m = next && line.match(new RegExp(`^${next}\\s*\\.\\s*${END}?\\s*([^:.${END}]{3,120})[:.${END}\\s]*(.*)$`));
    if (m) {
      sections.push({ title: clean(m[1]), lines: clean(m[2]) ? [clean(m[2])] : [] });
    } else if (sections.length) {
      if (clean(line) && !/^[:.,;]$/.test(clean(line))) sections[sections.length - 1].lines.push(clean(line));
    } else if (clean(line)) {
      head.push(clean(line));
    }
  }

  // Yangi qolip: I bo'lim "Умумий маълумотлар" — "nom: qiymat" maydonlari, qolganlari — xatboshilar.
  // Eski qolip (2014-y.): maydonlar I bo'limdan oldin keladi. Bo'limlar umuman bo'lmasa — butun matn.
  const general = /умумий/i.test(sections[0]?.title ?? '') ? sections[0] : null;
  const rest = general ? sections.slice(1) : sections;
  const toText = (s) => ({ title: s.title, paragraphs: s.lines });
  return {
    id,
    list: Number(list),
    title,
    date,
    person: personOf(title),
    degree: degreeOf(title),
    href: `${OAK}/pages/${id}`,
    generalTitle: general?.title ?? 'Умумий маълумотлар',
    fields: fieldsOf(general ? general.lines : sections.length ? head : []),
    sections: sections.length ? rest.map(toText) : [{ title: '', paragraphs: head }],
  };
}

const cache = (globalThis.__oakElonCache ??= new Map()); // kalit → { at, promise }

export function cached(key, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.promise;
  const promise = load();
  cache.set(key, { at: Date.now(), promise });
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value);
  promise.catch(() => cache.delete(key)); // xato keshda qolmasin
  return promise;
}

/** oak.uz dan HTML olish; sahifa mavjud bo'lmasa — null */
export async function fetchHtml(pathAndQuery) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(`${OAK}${pathAndQuery}`, {
      signal: ctrl.signal,
      cache: 'no-store',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; oak-site)' },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`oak.uz ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export const loadList = (list, page) => cached(`${list}:${page}`, async () => {
  const html = await fetchHtml(`/page/${list}?page=${page}`);
  if (html === null) throw new Error('oak.uz 404');
  const data = parseList(html);
  return { list: Number(list), page, ...data, lastPage: Math.max(data.lastPage, page) };
});

export const loadDetail = (id) => cached(`elon:${id}`, async () => {
  const html = await fetchHtml(`/pages/${id}`);
  return html === null ? null : parseDetail(html, id);
});
