// Chat-bot uchun bilim manbai: faqat saytdagi e'lon qilingan (published) ma'lumotlar.
// Sahifa, yangilik, material va matbuot — xotiradagi indeks; himoya e'lonlari (33 ming) — FTS; reestrlar — search ustuni.
import { getDb } from './db';
import { foldSearch, searchTerms } from './search-fold.js';

const parse = (s, fallback) => { try { return JSON.parse(s); } catch { return fallback; } };

// Matn emas, manzil yoki texnik qiymat saqlaydigan kalitlar
const SKIP = new Set([
  'href', 'src', 'url', 'image', 'images', 'img', 'poster', 'youtube', 'icon', 'id', 'slug', 'mapEmbed', 'phoneHref',
  'trustPhoneHref', 'cover', 'logo', 'color', 'type', 'tone', 'status', 'tag', 'list', 'align', 'oakId', 'stored', 'mime',
  'photo', 'notes_src', 'source_url', 'public_id', 'size', 'allHref', 'leadHref', 'contactUrl', 'more', 'embed',
]);

const stripHtml = (s) => String(s)
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|div|li|tr|h\d)>/gi, '\n')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, '&')
  .replace(/[ \t]+/g, ' ')
  .replace(/\n\s*\n+/g, '\n')
  .trim();

/** JSON tuzilmadagi barcha ko'rinadigan matnlar (havola va identifikatorlarsiz) */
function collectText(value, out = [], key = '') {
  if (out.length > 4000) return out;
  if (typeof value === 'string') {
    if (!SKIP.has(key) && value.trim() && !/^(https?:)?\/\//.test(value) && !/^\/[\w/.-]*$/.test(value)) out.push(stripHtml(value));
  } else if (Array.isArray(value)) {
    for (const v of value) collectText(v, out, key);
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) collectText(v, out, k);
  }
  return out;
}

/** Hujjat ichidagi havolalar (fayllar, ichki sahifalar): bot foydalanuvchiga to'g'ri manzilni bera olsin */
function collectLinks(value, out = []) {
  if (out.length > 60) return out;
  if (Array.isArray(value)) value.forEach((v) => collectLinks(v, out));
  else if (value && typeof value === 'object') {
    const href = value.href ?? value.url ?? value.src;
    const label = value.title ?? value.label ?? value.text ?? value.name;
    if (typeof href === 'string' && typeof label === 'string' && label.trim() && /^(\/|https:\/\/(www\.)?oak\.uz)/.test(href)) {
      out.push({ label: stripHtml(label).slice(0, 160), href });
    }
    Object.values(value).forEach((v) => collectLinks(v, out));
  }
  return out;
}

const INDEX_TTL = 5 * 60 * 1000;
const state = (globalThis.__oakChatIndex ??= { at: 0, version: null, docs: [], byUrl: new Map() });

const contentVersion = () => getDb().prepare("SELECT value FROM meta WHERE key = 'content_version'").pluck().get() ?? '0';

function doc(type, url, title, parts, links = []) {
  const text = parts.filter(Boolean).join('\n').slice(0, 60000);
  return { type, url, title, text, links, foldTitle: foldSearch(title), fold: foldSearch(`${title}\n${text}`) };
}

function buildIndex() {
  const db = getDb();
  const docs = [];
  for (const p of db.prepare("SELECT slug, data FROM pages WHERE status = 'published'").all()) {
    const d = parse(p.data, {});
    docs.push(doc('page', `/${p.slug}`, d.title || p.slug, collectText(d), collectLinks(d)));
  }
  for (const n of db.prepare("SELECT public_id, type, title, excerpt, body, date FROM news WHERE status = 'published' ORDER BY date DESC").all()) {
    const body = parse(n.body, []);
    docs.push(doc(n.type === 'elon' ? 'announcement' : 'news', `/yangiliklar/${n.public_id}`, n.title,
      [`Sana: ${n.date}`, n.excerpt, ...collectText(body)], collectLinks(body)));
  }
  for (const m of db.prepare("SELECT id, title, date, blocks FROM materials WHERE status = 'published'").all()) {
    const blocks = parse(m.blocks, []);
    docs.push(doc('material', `/material/${m.id}`, m.title, [m.date && `Sana: ${m.date}`, ...collectText(blocks)], collectLinks(blocks)));
  }
  for (const r of db.prepare("SELECT title, text, href, date FROM press WHERE status = 'published'").all()) {
    const url = /^\//.test(r.href) ? r.href : (r.href || '/matbuot');
    docs.push(doc('press', url, r.title, [r.date && `Sana: ${r.date}`, stripHtml(r.text)]));
  }
  const faq = parse(db.prepare("SELECT value FROM settings WHERE key = 'faq'").pluck().get(), []);
  for (const f of Array.isArray(faq) ? faq : []) {
    docs.push(doc('faq', '/tez-tez-beriladigan-savollarga-javoblar', f.q, collectText(f.a)));
  }
  return docs;
}

function index() {
  const now = Date.now();
  if (now - state.at > INDEX_TTL || state.version !== contentVersion()) {
    state.docs = buildIndex();
    state.byUrl = new Map(state.docs.map((d) => [d.url, d]));
    state.at = now;
    state.version = contentVersion();
  }
  return state.docs;
}

/** Matnning so'rovga eng mos bo'lagi (taxminan 400 belgi) */
function bestSnippet(text, terms, size = 420) {
  const chunks = text.split(/\n+/).flatMap((line) => (line.length > size ? line.match(new RegExp(`[^]{1,${size}}`, 'g')) : [line]));
  let best = chunks[0] ?? '';
  let bestScore = -1;
  for (const c of chunks) {
    const f = foldSearch(c);
    const score = terms.reduce((s, t) => s + (f.includes(t) ? 1 : 0), 0);
    if (score > bestScore) { best = c; bestScore = score; }
  }
  return best.slice(0, size);
}

const TYPE_LABEL = {
  page: 'Sahifa', news: 'Yangilik', announcement: 'E’lon', material: 'Material', press: 'Matbuot', faq: 'Ko‘p beriladigan savol',
};

/** Sahifa, yangilik, material, matbuot va FAQ bo'yicha qidiruv */
export function searchSite(query, limit = 8, { full = false } = {}) {
  const terms = searchTerms(query);
  if (!terms.length) return [];
  if (full) return rankDocs(terms, limit);
  const need = Math.max(1, Math.ceil(terms.length * 0.6));
  const scored = [];
  for (const d of index()) {
    let hits = 0;
    let score = 0;
    for (const t of terms) {
      const inTitle = d.foldTitle.includes(t);
      const inText = inTitle || d.fold.includes(t);
      if (!inText) continue;
      hits += 1;
      score += inTitle ? 4 : 1;
    }
    if (hits >= need) scored.push({ d, score: score + hits * 2 + (d.type === 'faq' || d.type === 'page' ? 1 : 0) });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ d }) => ({
    type: TYPE_LABEL[d.type], title: d.title, url: d.url, snippet: bestSnippet(d.text, terms),
  }));
}

/**
 * Kalit so'zsiz rejim uchun: har bir hujjat mosligi (0–1) va to'liq matni bilan.
 * Sarlavhadagi moslik qimmatroq; FAQ savoli sarlavha hisoblanadi.
 */
function rankDocs(terms, limit) {
  const out = [];
  for (const d of index()) {
    let hits = 0;
    let titleHits = 0;
    for (const t of terms) {
      if (d.foldTitle.includes(t)) { hits += 1; titleHits += 1; } else if (d.fold.includes(t)) hits += 1;
    }
    if (!hits) continue;
    const coverage = hits / terms.length;
    const score = coverage * 2 + (titleHits / terms.length) * 3 + (d.type === 'faq' ? 0.6 : d.type === 'page' ? 0.3 : 0);
    out.push({ d, score, coverage, titleCoverage: titleHits / terms.length });
  }
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, limit).map(({ d, score, coverage, titleCoverage }) => ({
    kind: d.type, type: TYPE_LABEL[d.type], title: d.title, url: d.url, text: d.text,
    snippet: bestSnippet(d.text, terms), score, coverage, titleCoverage,
  }));
}

const ELON_LIST_NAME = { 8: 'Ilmiy kengashlar', 31: 'Mustaqil ilmiy kengash' };

/** Dissertatsiya himoyasi e'lonlari (FTS): ism, mavzu, ixtisoslik, kengash bo'yicha */
export function searchDefenses(query, limit = 8) {
  const terms = searchTerms(query);
  if (!terms.length) return { total: 0, items: [] };
  const db = getDb();
  const match = terms.map((t) => `"${t}"*`).join(' ');
  const total = db.prepare(`SELECT COUNT(*) FROM elonlar e JOIN elonlar_fts f ON f.rowid = e.id
    WHERE elonlar_fts MATCH ? AND e.status = 'published'`).pluck().get(match);
  const rows = db.prepare(`SELECT e.id, e.list, e.title, e.person, e.degree, e.date FROM elonlar e JOIN elonlar_fts f ON f.rowid = e.id
    WHERE elonlar_fts MATCH ? AND e.status = 'published' ORDER BY f.rank, e.date DESC LIMIT ?`).all(match, limit);
  return {
    total,
    items: rows.map((r) => ({
      title: r.title, person: r.person, degree: r.degree, date: r.date, council: ELON_LIST_NAME[r.list] ?? '', url: `/himoya-elonlari/${r.id}`,
    })),
  };
}

const REGISTER_KIND = { degree: 'Ilmiy daraja', rank: 'Ilmiy unvon', nostrification: 'Nostrifikatsiya' };
const REGISTER_STAGE = { 1: 'kelib tushgan hujjatlar', 2: 'to‘xtatilganlar', 3: 'rad etilganlar', 4: 'tasdiqlanganlar' };

/** Ochiq reestrlar: ilmiy daraja, unvon va nostrifikatsiya bo'yicha talabgorlar holati */
export function searchRegisters(query, limit = 10) {
  const terms = searchTerms(query);
  if (!terms.length) return { total: 0, items: [] };
  const db = getDb();
  const where = terms.map(() => "search LIKE ? ESCAPE '\\'").join(' AND ');
  const args = terms.map((t) => `%${t.replace(/[\\%_]/g, '\\$&')}%`);
  const total = db.prepare(`SELECT COUNT(*) FROM register_rows WHERE ${where}`).pluck().get(...args);
  const columns = new Map(db.prepare('SELECT kind, n, columns FROM registers').all().map((r) => [`${r.kind}:${r.n}`, parse(r.columns, [])]));
  const rows = db.prepare(`SELECT kind, n, cells FROM register_rows WHERE ${where} ORDER BY id DESC LIMIT ?`).all(...args, limit);
  return {
    total,
    items: rows.map((r) => {
      const cols = columns.get(`${r.kind}:${r.n}`) ?? [];
      const cells = parse(r.cells, []);
      return {
        register: `${REGISTER_KIND[r.kind] ?? r.kind} — ${REGISTER_STAGE[r.n] ?? r.n}`,
        row: Object.fromEntries(cells.map((c, i) => [cols[i] ?? `#${i + 1}`, c]).filter(([k]) => k !== 'Т/р')),
        url: `/ochiq-malumotlar/${r.kind}/${r.n}`,
      };
    }),
  };
}

const MAX_READ = 9000;

/** Sayt sahifasining to'liq matni. Faqat ichki manzil: /slug, /yangiliklar/ID, /material/ID, /himoya-elonlari/ID */
export function readPage(rawUrl) {
  let url = String(rawUrl ?? '').trim().replace(/^https?:\/\/(www\.)?oak\.uz/, '');
  url = url.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (!/^\/[\w\-/]*$/.test(url)) return null;
  const defense = url.match(/^\/himoya-elonlari\/(\d+)$/);
  if (defense) {
    const r = getDb().prepare("SELECT * FROM elonlar WHERE id = ? AND status = 'published'").get(Number(defense[1]));
    if (!r) return null;
    const fields = parse(r.fields, []);
    const sections = parse(r.sections, []);
    const text = [
      `Sana: ${r.date}`, r.person && `Talabgor: ${r.person}`, r.degree && `Daraja: ${r.degree}`,
      ...(Array.isArray(fields) ? fields : []).map((f) => `${f.label}: ${stripHtml(f.value ?? '')}`),
      ...collectText(sections),
    ].filter(Boolean).join('\n');
    return { url, title: r.title, text: text.slice(0, MAX_READ), truncated: text.length > MAX_READ, links: [] };
  }
  index();
  const d = state.byUrl.get(url);
  if (!d) return null;
  return { url, title: d.title, text: d.text.slice(0, MAX_READ), truncated: d.text.length > MAX_READ, links: d.links.slice(0, 40) };
}

/**
 * Har bir so'rovda o'zgarmaydigan asosiy ma'lumot: aloqa, menyu tuzilmasi, xizmatlar.
 * Tizim promptiga qo'shiladi va keshlanadi — shuning uchun faqat kontent o'zgarganda o'zgaradi.
 */
export function siteFacts() {
  const db = getDb();
  const settings = Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map((s) => [s.key, parse(s.value, null)]));
  const org = settings.org ?? {};
  const lines = [
    `Tashkilot: ${org.fullName ?? 'Oliy attestatsiya komissiyasi'} (OAK). Rasmiy sayt: https://oak.uz`,
    `Manzil: ${org.address ?? ''}`,
    `Telefon: +998 ${org.phone ?? ''}; ishonch telefoni: +998 ${org.trustPhone ?? ''}; e-mail: ${org.email ?? ''}`,
    `Ish vaqti: ${org.workHours ?? ''}. Jamoat transporti: ${org.transport ?? ''}`,
    '',
    'Sayt menyusi (bo‘lim → sahifa manzili):',
  ];
  const menu = (items, depth = 0) => {
    for (const it of Array.isArray(items) ? items : []) {
      if (!it?.title) continue;
      lines.push(`${'  '.repeat(depth)}- ${it.title}${it.href ? ` → ${it.href}` : ''}`);
      if (it.children) menu(it.children, depth + 1);
    }
  };
  menu(settings.nav);
  menu(settings.section_menus);
  const list = (title, items) => {
    if (!Array.isArray(items) || !items.length) return;
    lines.push('', `${title}:`);
    for (const it of items) if (it?.title) lines.push(`- ${it.title}${it.text ? ` — ${stripHtml(it.text)}` : ''}${it.href ? ` → ${it.href}` : ''}`);
  };
  list('Xizmatlar', settings.services);
  list('Tezkor havolalar', settings.quick_links);
  list('Ochiq ma’lumotlar', settings.open_data?.items);
  list('Bosh sahifadagi kartalar', settings.hero_cards);
  lines.push('', 'Boshqa sahifalar: /yangiliklar (yangiliklar va e’lonlar), /hujjatlar-arxivi (eski sayt hujjatlari), /mediateka (foto, video, audio), /muhokamalar-forumi, /boglanish (onlayn murojaat), /obuna (yangiliklarga obuna), /korrupsiyaga-qarshi-murojaat');
  return lines.join('\n');
}
