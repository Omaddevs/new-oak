'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Trend } from './DashCharts';
import { Icon } from './ui';

const PERIODS = [
  { id: 'kun', label: 'Kun', prev: 'oldingi kunga nisbatan' },
  { id: 'hafta', label: 'Hafta', prev: 'oldingi haftaga nisbatan' },
  { id: 'oy', label: 'Oy', prev: 'oldingi oyga nisbatan' },
];
const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const total = (col) => (col ? col.parts.reduce((s, v) => s + v, 0) : 0);

/** O'qning yumaloq yuqori chegarasi va 6 ta belgisi */
function ticks(max) {
  const top = Math.max(5, max);
  const p = 10 ** Math.floor(Math.log10(top));
  const nice = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((m) => m >= top);
  return { nice, marks: [5, 4, 3, 2, 1, 0].map((k) => (nice * k) / 5) };
}
const tickText = (v) => {
  if (v >= 1000000) return `${String(Math.round(v / 100000) / 10).replace('.', ',')}M`;
  if (v >= 1000) return `${String(Math.round(v / 100) / 10).replace('.', ',')}K`;
  return String(Math.round(v));
};

/**
 * "Ko'rishlar dinamikasi": davr (kun / hafta / oy) tanlanadi; ustun ustiga borilganda yoki fokusda tarkibi ko'rinadi.
 * flow: { kun: { columns, initial }, hafta: {...}, oy: {...} }; columns: [{ label, title, parts }]
 */
export default function ViewsFlow({ flow, series, href }) {
  const [period, setPeriod] = useState('oy');
  const [hover, setHover] = useState(null);

  const { columns, initial } = flow[period];
  const active = hover ?? initial;
  const current = columns[active];
  const meta = PERIODS.find((p) => p.id === period);
  const { nice, marks } = ticks(Math.max(...columns.map(total)));

  return (
    <>
      <div className="n-flowhead">
        <div className="n-flowtitle">
          <h2>Ko‘rishlar dinamikasi</h2>
          <div className="n-hero">
            <b>{fmt(total(current))}</b>
            {active > 0
              ? <Trend cur={total(current)} prev={total(columns[active - 1])} suffix={meta.prev} />
              : <span className="f-trend">{current.title}</span>}
          </div>
        </div>
        <div className="n-flowtools">
          <div className="n-tabs" role="group" aria-label="Davr">
            {PERIODS.map((p) => (
              <button key={p.id} type="button" className={p.id === period ? 'is-active' : ''} aria-pressed={p.id === period} onClick={() => { setPeriod(p.id); setHover(null); }}>
                {p.label}
              </button>
            ))}
          </div>
          <Link href={href} className="n-roundbtn" aria-label="Boshqa davrni tanlash" title="Boshqa davrni tanlash"><Icon name="calendar" /></Link>
        </div>
      </div>

      <div className="n-bars">
        <div className="n-bars__axis" aria-hidden="true">
          {marks.map((m) => <span key={m}><small>{tickText(m)}</small><i /></span>)}
        </div>
        <div className="n-bars__plot" onMouseLeave={() => setHover(null)}>
          {columns.map((c, i) => {
            const t = total(c);
            const isLast = i === columns.length - 1;
            return (
              <button
                key={`${period}-${c.label}-${i}`}
                type="button"
                className={`n-bar${i === active ? ' is-active' : ''}${isLast ? ' is-partial' : ''}`}
                aria-label={`${c.title}: ${fmt(t)} ta ko‘rish${isLast ? ', davr hali tugamagan' : ''}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <span className="n-bar__slot"><i style={{ height: `${t ? Math.max(1.5, (t / nice) * 100) : 0}%` }} /></span>
                <small>{c.label}</small>
              </button>
            );
          })}
          {hover !== null && (
            <div className="n-tip" role="status" style={{ left: `clamp(84px, ${((hover + 0.5) / columns.length) * 100}%, calc(100% - 84px))` }}>
              <strong>{current.title}{hover === columns.length - 1 ? ' (tugamagan)' : ''}</strong>
              {series.map((s, si) => <span key={s.label}>{s.label}<b>{fmt(current.parts[si])}</b></span>)}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
