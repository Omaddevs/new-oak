'use client';

import { useState } from 'react';
import { Legend, StackedBars, Trend } from './DashCharts';

const PERIODS = [
  { id: 'kun', label: 'Kun', prev: 'oldingi kunga nisbatan' },
  { id: 'hafta', label: 'Hafta', prev: 'oldingi haftaga nisbatan' },
  { id: 'oy', label: 'Oy', prev: 'oldingi oyga nisbatan' },
];
const total = (col) => (col ? col.parts.reduce((s, v) => s + v, 0) : 0);

/**
 * "Ko'rishlar dinamikasi": davr (kun / hafta / oy) va ustun tanlanadi.
 * flow: { kun: { columns, initial }, hafta: {...}, oy: {...} }; columns: [{ label, title, parts }]
 */
export default function ViewsFlow({ flow, series }) {
  const [period, setPeriod] = useState('oy');
  // Har davr uchun tanlangan ustun alohida eslab qolinadi
  const [picked, setPicked] = useState({});
  const [hover, setHover] = useState(null);

  const { columns, initial } = flow[period];
  const selected = picked[period] ?? initial;
  const active = hover ?? selected;
  const current = columns[active];
  const meta = PERIODS.find((p) => p.id === period);

  const choosePeriod = (id) => {
    setPeriod(id);
    setHover(null);
  };

  return (
    <>
      <div className="f-flowhead">
        <div className="f-big">
          <b>{total(current).toLocaleString('ru-RU')}</b>
          {active > 0
            ? <Trend cur={total(current)} prev={total(columns[active - 1])} suffix={meta.prev} />
            : <span className="f-trend">{current.title}</span>}
        </div>
        <div className="f-seg" role="group" aria-label="Davr">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" className={p.id === period ? 'is-active' : ''} aria-pressed={p.id === period} onClick={() => choosePeriod(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <StackedBars
        columns={columns}
        series={series}
        highlight={active}
        selected={selected}
        onSelect={(i) => { setPicked((s) => ({ ...s, [period]: i })); setHover(null); }}
        onPreview={setHover}
      />
      <Legend items={series} />
    </>
  );
}
