'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AppWindow, ArrowUpRight, BookOpen, Bot, Building2, ChartNoAxesColumn, CircleHelp, Clock, Database, FlaskConical, Handshake,
  House, LayoutTemplate, Layers, Mail, Menu, PanelsTopLeft, Search, Share2, Sparkles, Target, TriangleAlert, Type, X, Zap,
} from 'lucide-react';
import { fmtDateTime } from '@/lib/format';
import { foldNewLatin } from '@/lib/alifbo';

const ICON_PROPS = { size: '1.2em', strokeWidth: 1.8, 'aria-hidden': true };

const GROUPS = {
  Tashkilot: { icon: Building2, tone: 'blue', hint: 'Sarlavha va pastki qismdagi rasmiy ma’lumotlar' },
  Menyu: { icon: Menu, tone: 'violet', hint: 'Saytdagi navigatsiya va havolalar' },
  'Bosh sahifa': { icon: House, tone: 'teal', hint: 'Bloklar boş sahifadagi tartibda' },
  Integratsiya: { icon: Bot, tone: 'sky', hint: 'Telegram bot va e-poçta: bildirişnomalar, statistika, yangiliklarga obuna' },
};

const ITEM_ICON = {
  org: Building2, socials: Share2, nav: Menu, section_menus: PanelsTopLeft, quick_links: Zap,
  hero_text: Type, hero_cards: LayoutTemplate, hero_platforms: AppWindow, services: Sparkles, publications: BookOpen,
  strategy: Target, open_data: Database, stats: ChartNoAxesColumn, fields: FlaskConical, partners: Handshake, faq: CircleHelp,
  telegram: Bot, pochta: Mail,
};

const toDate = (v) => (v ? new Date(`${v.replace(' ', 'T')}Z`) : null);

function ago(v) {
  const d = toDate(v);
  if (!d || Number.isNaN(d.getTime())) return '';
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 1) return 'hozirgina';
  if (min < 60) return `${min} daqiqa oldin`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} soat oldin`;
  const days = Math.round(h / 24);
  if (days < 30) return `${days} kun oldin`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} oy oldin`;
  return `${Math.round(months / 12)} yil oldin`;
}

const isFresh = (v) => {
  const d = toDate(v);
  return d && Date.now() - d.getTime() < 24 * 3600 * 1000;
};

const norm = (s) => foldNewLatin(s.toLowerCase()).replace(/[‘’ʻʼ'`“”"]/g, '');

function Hl({ text, q }) {
  if (!q) return text;
  const i = norm(text).indexOf(q);
  // Apostroflar olib tashlangani uchun indeks mos kelmasa, belgilamasdan qaytariladi
  if (i < 0 || norm(text.slice(0, i + q.length)).length !== i + q.length) return text;
  return <>{text.slice(0, i)}<mark className="st-hl">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

function SizePill({ size, icon: Glyph = Bot }) {
  if (!size) return null;
  // Maxsus holat yozuvi (masalan, Telegram bot: "2 ta bot ishlamoqda")
  if (size.text) {
    return <span className={`st-pill${size.tone ? ` is-${size.tone}` : ''}`}><Glyph {...ICON_PROPS} />{size.text}</span>;
  }
  if (size.unit === 'maydon') {
    const full = size.count === size.total;
    return (
      <span className={`st-pill${full ? '' : ' is-part'}`} title={`${size.total} ta maydondan ${size.count} tasi töldirilgan`}>
        <span className="st-pill__meter"><i style={{ width: `${size.total ? (size.count / size.total) * 100 : 0}%` }} /></span>
        {size.count}/{size.total} maydon
      </span>
    );
  }
  return (
    <span className={`st-pill${size.count ? '' : ' is-empty'}`}>
      <Layers {...ICON_PROPS} />
      {size.count ? `${size.count} ta element` : 'Böş'}
    </span>
  );
}

function Card({ item, index, order, q }) {
  const Glyph = ITEM_ICON[item.key] ?? Layers;
  const fresh = isFresh(item.updatedAt);
  return (
    <Link href={`/admin/sozlamalar/${item.key}`} className="st-card" style={{ '--i': index }}>
      <span className="st-card__top">
        <span className="st-card__ic"><Glyph {...ICON_PROPS} /></span>
        {order != null && <span className="st-card__order" title="Boş sahifadagi tartib raqami">{String(order).padStart(2, '0')}</span>}
        {fresh && <span className="st-card__fresh">Yangilandi</span>}
        <span className="st-card__go"><ArrowUpRight {...ICON_PROPS} /></span>
      </span>
      <b className="st-card__title"><Hl text={item.label} q={q} /></b>
      <small className="st-card__desc"><Hl text={item.desc} q={q} /></small>
      <span className="st-card__foot">
        {item.missing ? (
          <span className="st-pill is-warn"><TriangleAlert {...ICON_PROPS} />Bazada yöq</span>
        ) : (
          <SizePill size={item.size} icon={Glyph} />
        )}
        {item.updatedAt && (
          <span className="st-card__time" suppressHydrationWarning title={`${fmtDateTime(item.updatedAt)}${item.updatedBy ? ` · ${item.updatedBy}` : ''}`}>
            <Clock {...ICON_PROPS} />{ago(item.updatedAt)}
          </span>
        )}
      </span>
    </Link>
  );
}

export default function SettingsBoard({ items }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');
  const [, tick] = useState(0);
  const inputRef = useRef(null);
  const q = norm(query.trim());

  // "N daqiqa oldin" yozuvlari yangilanib tursin
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 60000);
    return () => clearInterval(t);
  }, []);

  // "/" — qidiruvga o'tish, Esc — tozalash
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const groups = useMemo(() => [...new Set(items.map((s) => s.group))], [items]);
  const order = useMemo(() => {
    const map = {};
    items.filter((s) => s.group === 'Boş sahifa').forEach((s, i) => { map[s.key] = i + 1; });
    return map;
  }, [items]);

  const latest = useMemo(
    () => items.filter((s) => s.updatedAt).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0] ?? null,
    [items],
  );
  const missing = items.filter((s) => s.missing).length;

  const visible = items.filter((s) => (group === 'all' || s.group === group)
    && (!q || norm(`${s.label} ${s.desc} ${s.group}`).includes(q)));

  let cardIndex = 0;

  return (
    <div className="st">
      {/* ---------- Umumiy ko'rinish ---------- */}
      <div className="st-overview" style={{ '--groups': groups.length }}>
        {latest ? (
          <Link href={`/admin/sozlamalar/${latest.key}`} className="st-hero">
            <span className="st-hero__glow" aria-hidden="true" />
            <span className="st-hero__head"><Clock {...ICON_PROPS} />Oxirgi özgariş</span>
            <b className="st-hero__title">{latest.label}</b>
            <span className="st-hero__meta" suppressHydrationWarning>
              {ago(latest.updatedAt)}{latest.updatedBy ? ` · ${latest.updatedBy}` : ''}
              <ArrowUpRight {...ICON_PROPS} />
            </span>
          </Link>
        ) : (
          <div className="st-hero">
            <span className="st-hero__head"><Clock {...ICON_PROPS} />Oxirgi özgariş</span>
            <b className="st-hero__title">Hali özgartirilmagan</b>
          </div>
        )}
        {groups.map((g) => {
          const meta = GROUPS[g] ?? { icon: Layers, tone: 'blue', hint: '' };
          const Glyph = meta.icon;
          const count = items.filter((s) => s.group === g).length;
          const active = group === g;
          return (
            <button
              key={g}
              type="button"
              className={`st-stat st-tone-${meta.tone}${active ? ' is-active' : ''}`}
              onClick={() => setGroup(active ? 'all' : g)}
              aria-pressed={active}
            >
              <span className="st-stat__ic"><Glyph {...ICON_PROPS} /></span>
              <span className="st-stat__num">{count}</span>
              <span className="st-stat__label">{g}</span>
              <span className="st-stat__hint">{meta.hint}</span>
            </button>
          );
        })}
      </div>

      {missing > 0 && (
        <div className="st-alert">
          <TriangleAlert {...ICON_PROPS} />
          <span><b>{missing} ta sozlama bazada yöq.</b> Ularni töldiriş uçun serverda <code>npm run seed</code> ni işga tuşiring.</span>
        </div>
      )}

      {/* ---------- Qidiruv va filtr ---------- */}
      <div className="st-toolbar">
        <label className="st-search">
          <Search {...ICON_PROPS} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') { setQuery(''); e.currentTarget.blur(); } }}
            placeholder="Sozlamani qidiring: menyu, banner, telefon…"
            aria-label="Sozlamalardan qidiriş"
          />
          {query ? (
            <button type="button" className="st-search__clear" onClick={() => { setQuery(''); inputRef.current?.focus(); }} aria-label="Tozalaş">
              <X {...ICON_PROPS} />
            </button>
          ) : <kbd>/</kbd>}
        </label>
        <div className="st-seg" role="group" aria-label="Guruh böyiça filtr">
          {['all', ...groups].map((g) => (
            <button key={g} type="button" className={group === g ? 'is-on' : ''} onClick={() => setGroup(g)} aria-pressed={group === g}>
              {g === 'all' ? 'Hammasi' : g}
              <span>{g === 'all' ? items.length : items.filter((s) => s.group === g).length}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Guruhlar ---------- */}
      {visible.length === 0 ? (
        <div className="st-empty">
          <span className="st-empty__ic"><Search {...ICON_PROPS} /></span>
          <b>“{query.trim()}” böyiça heç narsa topilmadi</b>
          <small>Boşqa söz bilan qidiring yoki filtrni olib taşlang</small>
          <button type="button" className="a-btn a-btn--sm" onClick={() => { setQuery(''); setGroup('all'); }}>Filtrlarni tozalaş</button>
        </div>
      ) : groups.map((g) => {
        const list = visible.filter((s) => s.group === g);
        if (!list.length) return null;
        const meta = GROUPS[g] ?? { icon: Layers, tone: 'blue', hint: '' };
        const Glyph = meta.icon;
        return (
          <section key={g} className={`st-group st-tone-${meta.tone}`}>
            <header className="st-group__head">
              <span className="st-group__ic"><Glyph {...ICON_PROPS} /></span>
              <span className="st-group__text">
                <h2>{g}<span>{list.length}</span></h2>
                {meta.hint && <small>{meta.hint}</small>}
              </span>
            </header>
            <div className="st-grid">
              {list.map((s) => (
                <Card key={s.key} item={s} index={cardIndex++} order={order[s.key]} q={q} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
