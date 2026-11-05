import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';
import SmartLink from './SmartLink';
import { NAV, QUICK_LINKS, SECTION_MENUS } from '../data/content';
import { ALL_NEWS } from '../data/news';

/* ---------- Qidiruv indeksi ---------- */
const norm = (s = '') =>
  s.toLowerCase().replace(/[‘’ʼʻ`´']/g, "'").replace(/\s+/g, ' ').trim();

const INDEX = [
  ...[...NAV, ...SECTION_MENUS].flatMap((g) =>
    (g.children || [{ title: g.title, href: g.href }]).map((c) => ({
      kind: 'page', title: c.title, href: c.href, meta: g.title,
    }))
  ),
  ...QUICK_LINKS.map((l) => ({ kind: 'page', title: l.title, href: l.href, meta: 'Tezkor havolalar' })),
  ...ALL_NEWS.map((n) => ({
    kind: 'news', title: n.title, href: n.href, meta: n.date, image: n.image,
    tag: n.type === 'elon' ? 'E’lon' : 'Yangilik', body: n.excerpt,
  })),
].map((it) => ({ ...it, _t: norm(it.title), _b: norm(it.body) }));

const SUGGESTIONS = ['Dissertatsiya himoyasi', 'Ilmiy darajalar', 'Rahbariyat', 'Davlat xaridlari', 'Yoshlar siyosati'];
const POPULAR = ['Rahbariyat', 'Qonunlar', 'Bo‘sh ish o‘rinlari', 'Tanlovlar', 'Raqamli hukumat', 'Antikorrupsiya'];

function searchIndex(q) {
  const nq = norm(q);
  if (nq.length < 2) return { pages: [], news: [] };
  const words = nq.split(' ');
  const scored = INDEX.map((it) => {
    let s = 0;
    if (it._t.startsWith(nq)) s += 100;
    else if (it._t.includes(nq)) s += 60;
    for (const w of words) {
      if (it._t.includes(w)) s += 12;
      else if (it._b.includes(w)) s += 4;
      else return null; // barcha so'zlar topilishi shart
    }
    return { ...it, score: s };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
  return {
    pages: scored.filter((x) => x.kind === 'page').slice(0, 5),
    news: scored.filter((x) => x.kind === 'news').slice(0, 5),
  };
}

/* Mos kelgan qismni ajratib ko'rsatish (apostrof variantlariga chidamli) */
function Highlight({ text, q }) {
  const nq = norm(q);
  if (nq.length < 2) return text;
  const nt = norm(text);
  // norm() uzunlikni saqlaydi (bo'shliqlar siqilishidan tashqari) — oddiy holat uchun yetarli
  const words = [...new Set(nq.split(' ').filter((w) => w.length > 1))];
  const marks = new Array(text.length).fill(false);
  if (nt.length === text.length) {
    for (const w of words) {
      let i = nt.indexOf(w);
      while (i !== -1) { for (let k = i; k < i + w.length; k++) marks[k] = true; i = nt.indexOf(w, i + 1); }
    }
  }
  const out = [];
  let buf = '', on = false;
  text.split('').forEach((ch, i) => {
    if (marks[i] !== on) { if (buf) out.push(on ? <mark key={i}>{buf}</mark> : buf); buf = ''; on = marks[i]; }
    buf += ch;
  });
  if (buf) out.push(on ? <mark key="e">{buf}</mark> : buf);
  return out;
}

/* Yozuv mashinkasi effektli placeholder */
function useTypewriter(active) {
  const [txt, setTxt] = useState('');
  useEffect(() => {
    if (!active) { setTxt(''); return; }
    let w = 0, i = 0, dir = 1, t;
    const tick = () => {
      const word = SUGGESTIONS[w];
      i += dir;
      setTxt(word.slice(0, i));
      let delay = dir > 0 ? 70 + Math.random() * 60 : 35;
      if (dir > 0 && i === word.length) { dir = -1; delay = 1600; }
      else if (dir < 0 && i === 0) { dir = 1; w = (w + 1) % SUGGESTIONS.length; delay = 350; }
      t = setTimeout(tick, delay);
    };
    t = setTimeout(tick, 900);
    return () => clearTimeout(t);
  }, [active]);
  return txt;
}

export default function SearchOverlay({ open, origin, onClose }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef(null);
  const list = useRef(null);
  const typed = useTypewriter(open && !q);
  const { pages, news } = useMemo(() => searchIndex(q), [q]);
  const flat = useMemo(() => [...pages, ...news], [pages, news]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 380);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setQ(''), 600);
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

  const style = { '--sx': `${origin.x}px`, '--sy': `${origin.y}px` };
  const has = q.trim().length >= 2;
  let n = -1;

  const renderItem = (it) => {
    n += 1;
    const idx = n;
    return (
      <li key={it.href + it.title} style={{ '--i': idx }}>
        <SmartLink
          href={it.href}
          className={`sr-item sr-item--${it.kind} ${idx === active ? 'is-active' : ''}`}
          onMouseEnter={() => setActive(idx)}
          onClick={onClose}
        >
          <span className="sr-item__thumb">
            {it.image ? <img src={it.image} alt="" loading="lazy" /> : <Icon name={it.kind === 'news' ? 'megaphone' : 'file'} />}
          </span>
          <span className="sr-item__body">
            <span className="sr-item__title"><Highlight text={it.title} q={q} /></span>
            <span className="sr-item__meta">
              {it.tag && <em>{it.tag}</em>}
              {it.meta}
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
      style={style}
      role="dialog"
      aria-modal="true"
      aria-label="Sayt bo‘yicha qidirish"
      aria-hidden={!open}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sx__bg" aria-hidden="true">
        <span className="sx__orb sx__orb--1" />
        <span className="sx__orb sx__orb--2" />
        <span className="sx__orb sx__orb--3" />
        <span className="sx__grid" />
      </div>

      <button className="sx__close" onClick={onClose} aria-label="Yopish" tabIndex={open ? 0 : -1}>
        <Icon name="close" />
        <kbd>Esc</kbd>
      </button>

      <div className="sx__inner" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <p className="sx__eyebrow"><span className="sx__pulse" />Sayt bo‘yicha qidiruv</p>

        <form className={`sx__form ${q ? 'has-value' : ''}`} onSubmit={onSubmit}>
          <Icon name="search" className="sx__lens" />
          <div className="sx__field">
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label="Qidirish"
              autoComplete="off"
              spellCheck="false"
              tabIndex={open ? 0 : -1}
            />
            {!q && (
              <span className="sx__ph" aria-hidden="true">
                {typed}<i className="sx__caret" />
              </span>
            )}
          </div>
          {q && (
            <button type="button" className="sx__clear" onClick={() => { setQ(''); input.current?.focus(); }} aria-label="Tozalash">
              <Icon name="close" />
            </button>
          )}
          <span className="sx__line" />
        </form>

        <div className="sx__panel" ref={list}>
          {!has && (
            <div className="sx__popular" key="pop">
              <p className="sx__label">Ko‘p qidiriladi</p>
              <div className="sx__chips">
                {POPULAR.map((p, i) => (
                  <button key={p} type="button" style={{ '--i': i }} onClick={() => { setQ(p); input.current?.focus(); }} tabIndex={open ? 0 : -1}>
                    <Icon name="search" />{p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {has && flat.length > 0 && (
            <div className="sx__results" key={norm(q)}>
              {pages.length > 0 && (
                <section>
                  <p className="sx__label">Sahifalar <b>{pages.length}</b></p>
                  <ul>{pages.map(renderItem)}</ul>
                </section>
              )}
              {news.length > 0 && (
                <section>
                  <p className="sx__label">Yangiliklar va e’lonlar <b>{news.length}</b></p>
                  <ul>{news.map(renderItem)}</ul>
                </section>
              )}
            </div>
          )}

          {has && flat.length === 0 && (
            <div className="sx__empty" key="empty">
              <span className="sx__empty-ic"><Icon name="search" /></span>
              <p>“{q}” bo‘yicha hech narsa topilmadi</p>
              <small>Boshqa so‘z bilan urinib ko‘ring</small>
            </div>
          )}
        </div>

        <div className="sx__hints" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> tanlash</span>
          <span><kbd>Enter</kbd> ochish</span>
          <span><kbd>Esc</kbd> yopish</span>
        </div>
      </div>
    </div>
  );
}
