import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';
import SmartLink from './SmartLink';
import { NAV, QUICK_LINKS, SECTION_MENUS } from '../data/content';
import { ALL_NEWS } from '../data/news';
import { PAGES, pageHref } from '../data/pages';
import Highlight from './Highlight';
import { foldMap, foldSearch, t } from '../i18n';
import '../styles/councils.css';
import { LIST_URL, MEMBERS_URL, councilHref, councilIndex, fanName, searchCouncils, useJson } from './councils/councilData';

/* ---------- Qidiruv indeksi ---------- */
// Kirill va lotinda yozilgan so'rov bir xil natija beradi
const norm = (s = '') => foldSearch(s);

// Matn emas, texnik qiymat saqlaydigan kalitlar: qidiruvga kirmaydi
const SKIP_KEYS = new Set(['href', 'url', 'src', 'image', 'images', 'img', 'icon', 'type', 'file', 'files', 'oakId', 'id', 'color', 'slug', 'plain', 'size', 'ext']);

/** Sahifa yoki yangilik obyektidagi barcha o'qiladigan matnlarni yig'adi (bloklar ichidagilar ham) */
function collectText(value, out = [], key = '') {
  if (SKIP_KEYS.has(key) || value == null) return out;
  if (typeof value === 'string') {
    const v = value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (v.length > 2 && !/^(\/|https?:|mailto:|tel:)/.test(v)) out.push(v);
  } else if (Array.isArray(value)) {
    value.forEach((x) => collectText(x, out));
  } else if (typeof value === 'object') {
    Object.entries(value).forEach(([k, x]) => collectText(x, out, k));
  }
  return out;
}

function buildIndex() {
  const byHref = new Map();
  const add = (it) => {
    const prev = byHref.get(it.href);
    if (prev) {
      // Menyudagi havola va sahifaning o'zi bitta natija bo'ladi: matn qo'shiladi
      if (it.texts?.length) prev.texts = [...(prev.texts || []), ...it.texts];
      return;
    }
    byHref.set(it.href, it);
  };

  [...NAV, ...SECTION_MENUS].forEach((g) =>
    (g.children || [{ title: g.title, href: g.href }]).forEach((c) =>
      add({ kind: 'page', title: c.title, href: c.href, meta: g.title })));
  QUICK_LINKS.forEach((l) => add({ kind: 'page', title: l.title, href: l.href, meta: t('sx.quick') }));
  Object.entries(PAGES).forEach(([slug, p]) => {
    const { title, section, ...rest } = p;
    add({ kind: 'page', title: title || slug, href: pageHref(slug), meta: section, texts: collectText(rest) });
  });
  ALL_NEWS.forEach((n) => add({
    kind: 'news', title: n.title, href: n.href, meta: n.date, image: n.image,
    tag: n.type === 'elon' ? t('type.elon') : t('type.news'),
    texts: collectText({ excerpt: n.excerpt, body: n.body }),
  }));

  return [...byHref.values()]
    .filter((it) => it.title && it.href)
    .map((it) => ({ ...it, texts: it.texts || [], _t: norm(it.title), _b: norm((it.texts || []).join('\n')) }));
}

const INDEX = buildIndex();
const POPULAR = t('sx.popularList');

/** Topilgan so'z atrofidagi qisqa parcha: "…ilmiy darajalar beruvçi kengaşlar…" */
function snippet(texts, needles) {
  // Avval to'liq gaplar (qisqa sarlavha emas) ichidan qidiriladi
  const ordered = [...texts.filter((x) => x.length >= 40), ...texts.filter((x) => x.length < 40)];
  for (const w of needles) {
    for (const text of ordered) {
      const { text: folded, idx } = foldMap(text);
      const pos = folded.indexOf(w);
      if (pos === -1) continue;
      const at = idx[pos] ?? 0;
      let from = Math.max(0, at - 50);
      let to = Math.min(text.length, at + 120);
      if (from > 0) from = text.indexOf(' ', from) + 1 || from;
      if (to < text.length) to = text.lastIndexOf(' ', to) > at ? text.lastIndexOf(' ', to) : to;
      return `${from > 0 ? '…' : ''}${text.slice(from, to).trim()}${to < text.length ? '…' : ''}`;
    }
  }
  return null;
}

function searchIndex(q) {
  const nq = norm(q);
  if (nq.length < 2) return { pages: [], news: [] };
  const words = nq.split(' ').filter(Boolean);
  const scored = INDEX.map((it) => {
    let s = 0;
    if (it._t.startsWith(nq)) s += 100;
    else if (it._t.includes(nq)) s += 60;
    else if (words.length > 1 && it._b.includes(nq)) s += 20; // butun ibora matn ichida
    const inBody = [];
    for (const w of words) {
      if (it._t.includes(w)) s += 12;
      else if (it._b.includes(w)) { s += 4; inBody.push(w); }
      else return null; // barcha so'zlar topilishi shart
    }
    return { it, s, inBody };
  }).filter(Boolean).sort((a, b) => b.s - a.s);

  // Sarlavhada bo'lmagan so'z matndan topilgan bo'lsa — o'sha joydan parcha ko'rsatiladi
  const pick = (kind) => scored.filter((x) => x.it.kind === kind).slice(0, 5).map(({ it, inBody }) => ({
    ...it,
    snip: inBody.length ? snippet(it.texts, words.length > 1 && it._b.includes(nq) ? [nq, ...inBody] : inBody) : null,
  }));
  return { pages: pick('page'), news: pick('news') };
}

/* ---------- Yaqinda qidirilganlar (faqat shu brauzerda) ---------- */
const RECENT_KEY = 'oak.search.recent';
const RECENT_MAX = 6;

function readRecent() {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

function useRecent() {
  const [list, setList] = useState(readRecent);
  const save = (next) => {
    setList(next);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* xususiy rejim */ }
  };
  return {
    list,
    push: (q) => {
      const v = q.trim().replace(/\s+/g, ' ');
      if (v.length < 2) return;
      save([v, ...readRecent().filter((x) => norm(x) !== norm(v))].slice(0, RECENT_MAX));
    },
    remove: (v) => save(list.filter((x) => x !== v)),
    clear: () => save([]),
  };
}

export default function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef(null);
  const list = useRef(null);
  const recent = useRecent();
  const { pages, news } = useMemo(() => searchIndex(q), [q]);
  // Ilmiy kengashlar: ma'lumot qidiruv birinchi ochilganda yuklanadi (keyin keshdan)
  const { data: cList } = useJson(open ? LIST_URL : null);
  const { data: cMembers } = useJson(open ? MEMBERS_URL : null);
  const cIndex = useMemo(() => councilIndex(cList, cMembers), [cList, cMembers]);
  const councils = useMemo(() => searchCouncils(cIndex, q).map(({ x, org, code, members }) => ({
    kind: 'council',
    href: councilHref(x),
    title: org,
    code,
    tag: x.d,
    meta: x.f.map(fanName).join(' · '),
    snip: members.length
      ? `${t('sx.member')}: ${members.slice(0, 3).join(', ')}${members.length > 3 ? ` +${members.length - 3}` : ''}`
      : null,
  })), [cIndex, q]);
  const flat = useMemo(() => [...pages, ...councils, ...news], [pages, councils, news]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 60);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setQ(''), 250);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    list.current?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e) => {
    if (!flat.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % flat.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + flat.length) % flat.length); }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const hit = flat[active];
    if (!hit) return;
    list.current?.querySelector('.is-active')?.click();
  };

  const has = q.trim().length >= 2;
  let n = -1;

  const renderItem = (it) => {
    n += 1;
    const idx = n;
    return (
      <li key={it.href + it.title + (it.code ?? '')} style={{ '--i': idx }}>
        <SmartLink
          href={it.href}
          className={`sr-item sr-item--${it.kind} ${idx === active ? 'is-active' : ''}`}
          onMouseEnter={() => setActive(idx)}
          onClick={() => { recent.push(q); onClose(); }}
        >
          <span className="sr-item__thumb">
            {it.image ? <img src={it.image} alt="" loading="lazy" /> : <Icon name={it.kind === 'news' ? 'megaphone' : it.kind === 'council' ? 'building' : 'file'} />}
          </span>
          <span className="sr-item__body">
            <span className="sr-item__title"><Highlight text={it.title} q={q} words /></span>
            {it.snip && <span className="sr-item__snip"><Highlight text={it.snip} q={q} words /></span>}
            <span className="sr-item__meta">
              {it.tag && <em className={it.kind === 'council' ? `sr-deg sr-deg--${it.tag.toLowerCase()}` : undefined}>{it.tag}</em>}
              {it.code && <code className="sr-code"><Highlight text={it.code.slice(it.tag.length + 1)} q={q} /></code>}
              <span className="sr-item__meta-text">{it.meta}</span>
            </span>
          </span>
          <Icon name="chevronR" className="sr-item__go" />
        </SmartLink>
      </li>
    );
  };

  return (
    <div
      className={`sx ${open ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('sx.dialog')}
      aria-hidden={!open}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sx__box">
        <form className={`sx__form ${q ? 'has-value' : ''}`} onSubmit={onSubmit}>
          <Icon name="search" className="sx__lens" />
          <div className="sx__field">
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label={t('header.search')}
              placeholder={`${t('header.search')}…`}
              autoComplete="off"
              spellCheck="false"
              tabIndex={open ? 0 : -1}
            />
          </div>
          {q && (
            <button type="button" className="sx__clear" onClick={() => { setQ(''); input.current?.focus(); }} aria-label={t('clear')}>
              {t('clear')}
            </button>
          )}
          <button type="button" className="sx__close" onClick={onClose} aria-label={t('close')} tabIndex={open ? 0 : -1}>
            <Icon name="close" />
          </button>
        </form>

        <div className="sx__panel" ref={list}>
          {!has && recent.list.length > 0 && (
            <div className="sx__recent" key="recent">
              <p className="sx__label">
                {t('sx.recent')}
                <button type="button" className="sx__label-act" onClick={recent.clear} tabIndex={open ? 0 : -1}>{t('sx.recentClear')}</button>
              </p>
              <ul>
                {recent.list.map((r) => (
                  <li key={r}>
                    <button type="button" className="sx__recent-q" onClick={() => { setQ(r); input.current?.focus(); }} tabIndex={open ? 0 : -1}>
                      <Icon name="clock" />{r}
                    </button>
                    <button type="button" className="sx__recent-x" onClick={() => recent.remove(r)} aria-label={t('sx.recentRemove', { q: r })} title={t('sx.recentRemove', { q: r })} tabIndex={open ? 0 : -1}>
                      <Icon name="close" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!has && (
            <div className="sx__popular" key="pop">
              <p className="sx__label">{t('sx.popular')}</p>
              <div className="sx__chips">
                {POPULAR.map((p) => (
                  <button key={p} type="button" onClick={() => { setQ(p); input.current?.focus(); }} tabIndex={open ? 0 : -1}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {has && flat.length > 0 && (
            <div className="sx__results" key={norm(q)}>
              {pages.length > 0 && (
                <section>
                  <p className="sx__label">{t('pages')} <b>{pages.length}</b></p>
                  <ul>{pages.map(renderItem)}</ul>
                </section>
              )}
              {councils.length > 0 && (
                <section>
                  <p className="sx__label">{t('sx.councils')} <b>{councils.length}</b></p>
                  <ul>{councils.map(renderItem)}</ul>
                </section>
              )}
              {news.length > 0 && (
                <section>
                  <p className="sx__label">{t('sx.news')} <b>{news.length}</b></p>
                  <ul>{news.map(renderItem)}</ul>
                </section>
              )}
            </div>
          )}

          {has && flat.length === 0 && (
            <div className="sx__empty" key="empty">
              <p>{t('sx.empty', { q })}</p>
              <small>{t('sx.emptyHint')}</small>
            </div>
          )}
        </div>

        <div className="sx__hints" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> {t('sx.select')}</span>
          <span><kbd>Enter</kbd> {t('sx.open')}</span>
          <span><kbd>Esc</kbd> {t('sx.close')}</span>
        </div>
      </div>
    </div>
  );
}
