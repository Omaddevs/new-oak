'use client';

import { useRef, useState } from 'react';
import { smooth, Trend } from './DashCharts';

const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const fmtPct = (v) => `${(v * 100).toFixed(1).replace('.', ',')}%`;
const fmtPos = (v) => v.toFixed(1).replace('.', ',');

const METRICS = [
  { id: 'clicks', label: 'Bosishlar', tone: 'blue', format: fmt },
  { id: 'impressions', label: 'Ko‘rsatilishlar', tone: 'violet', format: fmt },
  { id: 'ctr', label: 'CTR (bosish ulushi)', tone: 'green', format: fmtPct },
  { id: 'position', label: 'O‘rtacha o‘rin', tone: 'pink', format: fmtPos, invert: true },
];

const W = 1100;
const H = 260;
const PAD = { top: 12, right: 54, bottom: 24, left: 20 };

function dateLabel(iso) {
  const [, m, d] = iso.split('-');
  return `${d}.${m}`;
}

function Chart({ daily, metric }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const values = daily.map((d) => d[metric.id]);
  const inverted = metric.id === 'position';
  // O'rin uchun o'q teskari: 1-o'rin tepada. Boshqa ko'rsatkichlar noldan boshlanadi
  const lo = inverted ? Math.min(...values) * 0.9 : 0;
  const hi = Math.max(...values, inverted ? 1 : 0.0001) * 1.08;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const xs = (i) => PAD.left + (i * plotW) / Math.max(1, daily.length - 1);
  const ys = (v) => {
    const t = (v - lo) / Math.max(hi - lo, 1e-9);
    return PAD.top + (inverted ? t : 1 - t) * plotH;
  };
  const pts = daily.map((d, i) => [xs(i), ys(d[metric.id])]);
  const line = pts.length > 1 ? smooth(pts, 0, pts.length - 1) : '';
  const baseline = PAD.top + plotH;
  const area = line ? `${line} L${pts.at(-1)[0]},${baseline} L${pts[0][0]},${baseline} Z` : '';
  const active = hover ?? daily.length - 1;
  const every = Math.max(1, Math.ceil(daily.length / 12));

  const onMove = (e) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || !box.width) return;
    const x = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((x - PAD.left) / plotW) * (daily.length - 1));
    setHover(Math.max(0, Math.min(daily.length - 1, i)));
  };

  // Izoh oynasi nuqtaning yonida, grafik chetiga yaqin bo'lsa narigi tomonida: chiziqni yopmaydi
  const tipLeft = (pts[active][0] / W) * 100;
  const tipSide = tipLeft > 50 ? { right: `calc(${100 - tipLeft}% + 12px)` } : { left: `calc(${tipLeft}% + 12px)` };
  return (
    <div className="s-chartscroll">
      <div className="s-metric" ref={ref} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="c-svg" role="img" aria-label={`${metric.label}: kunlik grafik. Aniq sonlar pastdagi jadvalda.`}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const v = lo + (hi - lo) * t;
            const y = ys(v);
            return (
              <g key={t}>
                <line x1={0} x2={W - PAD.right + 4} y1={y} y2={y} className="c-grid" />
                <text x={W} y={y + 3} textAnchor="end" className="c-svg__label">{metric.format(v)}</text>
              </g>
            );
          })}
          {area && <path d={area} className={`s-metric__area t-${metric.tone}`} />}
          {line && <path d={line} className={`c-line__path t-${metric.tone}`} />}
          <line x1={pts[active][0]} x2={pts[active][0]} y1={PAD.top} y2={baseline} className="s-metric__cursor" />
          <circle cx={pts[active][0]} cy={pts[active][1]} r={5} className={`c-line__dot t-${metric.tone}`} />
          {daily.map((d, i) => ((daily.length - 1 - i) % every === 0
            ? <text key={d.date} x={xs(i)} y={H - 5} textAnchor="middle" className="c-svg__label">{dateLabel(d.date)}</text>
            : null))}
        </svg>
        {hover != null && (
          <div className="c-tip s-metric__tip" style={tipSide}>
            <strong>{daily[active].date.split('-').reverse().join('.')}</strong>
            {METRICS.map((m) => (
              <span key={m.id}><i className={`t-${m.tone}`} />{m.label}<b>{m.format(daily[active][m.id])}</b></span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** To'rtta ko'rsatkich tugmasi va tanlangan ko'rsatkichning kunlik grafigi */
export default function SearchMetrics({ daily, totals, previous, initial, prevLabel }) {
  const [metricId, setMetricId] = useState(METRICS.some((m) => m.id === initial) ? initial : 'clicks');
  const metric = METRICS.find((m) => m.id === metricId);
  return (
    <>
      <div className="s-kpis" role="group" aria-label="Grafikdagi ko‘rsatkich">
        {METRICS.map((m) => (
          <button key={m.id} type="button" className={`s-kpi s-kpi--link${m.id === metricId ? ' is-active' : ''}`} aria-pressed={m.id === metricId} onClick={() => setMetricId(m.id)}>
            <span className="s-kpi__label"><i className={`t-${m.tone}`} />{m.label}</span>
            <b className="s-kpi__value">{m.format(totals[m.id])}</b>
            <Trend cur={totals[m.id]} prev={previous[m.id]} suffix={prevLabel} invert={m.invert} />
          </button>
        ))}
      </div>
      <div className="s-panel">
        {daily.length > 0
          ? <Chart daily={daily} metric={metric} />
          : <p className="f-empty">Bu davrda Google ma’lumoti yo‘q</p>}
      </div>
    </>
  );
}
