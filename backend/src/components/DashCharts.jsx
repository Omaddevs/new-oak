// Boshqaruv paneli grafiklari (server komponentlari, brauzerda JS talab qilmaydi).
// Ranglar CSS'da: .t-blue, .t-ink, .t-green, .t-pink, .t-violet, .t-yellow, .t-gray

const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const pctOf = (v, total) => (total ? Math.round((v / total) * 100) : 0);

/** O'zgarish foizi. Oldingi davr 0 bo'lsa foiz hisoblanmaydi */
export function Trend({ cur, prev, suffix }) {
  if (!prev) return <span className="f-trend"><em className="is-flat">{cur ? 'yangi' : '0%'}</em> {suffix}</span>;
  const p = ((cur - prev) / prev) * 100;
  const tone = p > 0 ? 'is-up' : p < 0 ? 'is-down' : 'is-flat';
  return <span className="f-trend"><em className={tone}>{p > 0 ? '+' : ''}{p.toFixed(1).replace('.', ',')}%</em> {suffix}</span>;
}

export function Legend({ items, className = '' }) {
  return (
    <ul className={`c-legend ${className}`}>
      {items.map((s) => <li key={s.label}><i className={`t-${s.tone}`} />{s.label}</li>)}
    </ul>
  );
}

/** Segmentli chiziq: bo'laklar ulushi, `tip: true` bo'lak ustida qora yorliq bilan aniq son */
export function SegmentBars({ segments }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  return (
    <div className="c-seg">
      <div className="c-seg__bars">
        {segments.map((s) => (
          <div key={s.label} className="c-seg__part" style={{ flexGrow: total ? Math.max(s.value, total * 0.12) : 1 }}>
            {s.tip && total > 0
              ? <span className="c-seg__tip">{fmt(s.value)} ta</span>
              : <span className="c-seg__pct">{pctOf(s.value, total)}%</span>}
            <span className={`c-seg__bar ${total ? `t-${s.tone}` : 'c-seg__bar--off'}`} title={`${s.label}: ${fmt(s.value)}`} />
          </div>
        ))}
      </div>
      <Legend items={segments} />
    </div>
  );
}

/** Nuqtali guruhlar: har bir guruh — bir nechta nuqta ustuni, tepasida ulushi */
export function DotGroups({ groups, rows = 6, cols = 14 }) {
  const step = 9;
  const gap = 16;
  const total = groups.reduce((s, g) => s + g.value, 0);
  const gw = cols * step;
  const w = groups.length * gw + (groups.length - 1) * gap;
  const h = rows * step + 22;
  const max = Math.max(1, ...groups.flatMap((g) => g.series));
  return (
    <div className="c-dotgroups">
      <svg viewBox={`0 0 ${w} ${h}`} className="c-svg" role="img" aria-label={groups.map((g) => `${g.label}: ${fmt(g.value)}`).join(', ')}>
        {groups.map((g, gi) => {
          const x0 = gi * (gw + gap);
          const series = g.series.slice(-cols);
          return (
            <g key={g.label}>
              <text x={x0 + 2} y={12} className="c-svg__pct">{pctOf(g.value, total)}%</text>
              {Array.from({ length: cols }, (_, c) => {
                const v = series[c] ?? 0;
                const filled = v > 0 ? Math.max(1, Math.round((v / max) * rows)) : 0;
                return Array.from({ length: filled }, (_, r) => (
                  <circle key={`${c}-${r}`} cx={x0 + c * step + step / 2} cy={h - r * step - step / 2} r={3} className={`t-${g.tone}`} />
                ));
              })}
            </g>
          );
        })}
      </svg>
      <Legend items={groups} />
    </div>
  );
}

/** Nuqtalardan o'tuvchi silliq chiziq (Catmull-Rom → Bezier) */
function smooth(pts, from, to) {
  let d = '';
  for (let i = from; i <= to; i += 1) {
    const [x, y] = pts[i];
    if (i === from) {
      d += `M${x},${y}`;
    } else {
      const [x0, y0] = pts[i - 2] ?? pts[i - 1];
      const [x1, y1] = pts[i - 1];
      const [x3, y3] = pts[i + 1] ?? [x, y];
      d += ` C${x1 + (x - x0) / 6},${y1 + (y - y0) / 6} ${x - (x3 - x1) / 6},${y - (y3 - y1) / 6} ${x},${y}`;
    }
  }
  return d;
}

/** Chiziqli grafik. Oxirgi `fade` nuqta kulrang: Google'ning so'nggi kunlari hali to'liq emas */
export function LineChart({ points, tone = 'pink', fade = 2 }) {
  const w = 340;
  const h = 104;
  const pad = 14;
  const max = Math.max(1, ...points.map((p) => p.value)) * 1.1;
  const min = Math.min(...points.map((p) => p.value)) * 0.7;
  const xs = (i) => pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1);
  const ys = (v) => h - 22 - ((v - min) / Math.max(1, max - min)) * (h - 34);
  const pts = points.map((p, i) => [xs(i), ys(p.value)]);
  const split = Math.max(0, points.length - 1 - fade);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="c-svg c-line" role="img" aria-label={points.map((p) => `${p.label}: ${fmt(p.value)}`).join(', ')}>
      {pts.length > 1 && <path d={smooth(pts, 0, split)} className={`c-line__path t-${tone}`} />}
      {split < pts.length - 1 && <path d={smooth(pts, split, pts.length - 1)} className="c-line__path c-line__path--fade" />}
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} className={`c-line__dot ${i > split ? 'is-fade' : `t-${tone}`}`} />)}
      {points.map((p, i) => <text key={i} x={xs(i)} y={h - 4} textAnchor="middle" className="c-svg__label">{p.label}</text>)}
    </svg>
  );
}

/** To'lqin: yuqorida kelganlar, pastda yopilganlar; eng baland ustunlar to'q rangda */
export function MirrorBars({ columns, labels }) {
  const w = 300;
  const h = 128;
  const mid = 64;
  const step = w / columns.length;
  const bw = Math.min(5, step * 0.5);
  const max = Math.max(1, ...columns.flatMap((c) => [c.up, c.down]));
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="c-svg" role="img" aria-label={columns.map((c) => `${c.label}: ${c.up} / ${c.down}`).join(', ')}>
      {columns.map((c, i) => {
        const x = i * step + (step - bw) / 2;
        const up = Math.max(2, (c.up / max) * (mid - 6));
        const down = Math.max(2, (c.down / max) * (mid - 20));
        return (
          <g key={i}>
            <rect x={x} y={mid - up} width={bw} height={up} rx={bw / 2} className={c.up / max >= 0.55 ? 't-blue' : 't-blue is-soft'} />
            <rect x={x} y={mid + 3} width={bw} height={down} rx={bw / 2} className={c.down / max >= 0.3 ? 't-midgray' : 't-gray'} />
          </g>
        );
      })}
      {labels.map((l) => <text key={l.index} x={l.index * step + step / 2} y={h - 3} textAnchor="middle" className="c-svg__label">{l.text}</text>)}
    </svg>
  );
}

const STRIPES = { blue: '#2f6bff', pink: '#e8437c', green: '#1fa64a' };

/**
 * Ustma-ust ustunlar: ajratilgan ustun shtrixli, ustida izoh oynasi; qolganlari och rangda.
 * onSelect berilsa, har bir ustun ustida tugma bo'ladi (bosish, klaviatura, sichqoncha bilan ko'rish).
 */
export function StackedBars({ columns, series, highlight, selected, onSelect, onPreview, money = '' }) {
  const w = 560;
  const h = 236;
  const right = 54;
  const bottom = 20;
  const top = 8;
  const plotH = h - bottom - top;
  const step = (w - right) / columns.length;
  const bw = step * 0.8;
  const totals = columns.map((c) => c.parts.reduce((s, v) => s + v, 0));
  // Tepada izoh oynasi uchun joy qoladi
  const max = niceMax(Math.max(5, Math.max(...totals) * 1.4));
  const hi = highlight ?? totals.indexOf(Math.max(...totals));
  const barTop = top + plotH - (totals[hi] / max) * plotH;
  return (
    <div className="c-stack">
      <svg viewBox={`0 0 ${w} ${h}`} className="c-svg" {...(onSelect ? { 'aria-hidden': true } : { role: 'img', 'aria-label': columns.map((c, i) => `${c.label}: ${fmt(totals[i])}`).join(', ') })}>
        <defs>
          {Object.entries(STRIPES).map(([tone, color]) => (
            <pattern key={tone} id={`c-hatch-${tone}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(135)">
              <rect width="7" height="7" fill={color} />
              <line x1="0" y1="0" x2="0" y2="7" stroke="#fff" strokeWidth="2" strokeOpacity=".55" />
            </pattern>
          ))}
        </defs>
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => {
          const y = top + plotH - t * plotH;
          return (
            <g key={t}>
              <line x1={0} x2={w - right + 4} y1={y} y2={y} className="c-grid" />
              <text x={w} y={y + 3} textAnchor="end" className="c-svg__label">{money}{short(max * t)}</text>
            </g>
          );
        })}
        {columns.map((c, i) => {
          let y = top + plotH;
          const x = i * step + (step - bw) / 2;
          return (
            <g key={`${c.label}-${i}`}>
              {c.parts.map((v, si) => {
                const bh = (v / max) * plotH;
                if (bh <= 0) return null;
                y -= bh;
                return (
                  <rect key={si} x={x} y={y + 1.5} width={bw} height={Math.max(1, bh - 3)} rx={6}
                    className={i === hi ? '' : `t-${series[si].tone} is-pale`}
                    fill={i === hi ? `url(#c-hatch-${series[si].tone})` : undefined} />
                );
              })}
              <text x={x + bw / 2} y={h - 4} textAnchor="middle" className={`c-svg__label${i === hi ? ' is-strong' : ''}`}>{c.label}</text>
            </g>
          );
        })}
        {totals[hi] > 0 && (
          <circle cx={hi * step + step / 2} cy={barTop} r={4.5} className="c-stack__dot" />
        )}
      </svg>
      {onSelect && (
        <div className="c-stack__hits" style={{ width: `${((w - right) / w) * 100}%` }} onMouseLeave={() => onPreview?.(null)}>
          {columns.map((c, i) => (
            <button
              key={`${c.label}-${i}`}
              type="button"
              className={i === selected ? 'is-selected' : ''}
              aria-pressed={i === selected}
              aria-label={`${c.title ?? c.label}: ${fmt(totals[i])} ta ko‘rish`}
              onClick={() => onSelect(i)}
              onMouseEnter={() => onPreview?.(i)}
            />
          ))}
        </div>
      )}
      {(onSelect || totals[hi] > 0) && (
        <div className="c-tip" style={{ left: `clamp(100px, ${((hi * step + step / 2) / w) * 100}%, calc(100% - 100px))`, bottom: `min(${((h - barTop + 6) / h) * 100}%, calc(100% - 112px))` }}>
          {columns[hi].title && <strong>{columns[hi].title}</strong>}
          {series.map((s, si) => (
            <span key={s.label}><i className={`t-${s.tone}`} />{s.label}<b>{fmt(columns[hi].parts[si])}</b></span>
          ))}
        </div>
      )}
    </div>
  );
}

const niceMax = (v) => {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((m) => m >= v);
};
const short = (v) => (v >= 1000 ? `${Math.round(v / 100) / 10}k`.replace('.', ',') : String(Math.round(v * 10) / 10).replace('.', ','));

/** Donut: qalin halqa, tashqarida ingichka yoy, ichkarida nuqtali aylana, markazda jami */
export function Donut({ parts, center, caption }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const r = 42;
  const c = 2 * Math.PI * r;
  const outer = 2 * Math.PI * 57;
  let offset = 0;
  return (
    <svg viewBox="0 0 120 120" className="c-svg c-donut" role="img" aria-label={parts.map((p) => `${p.label}: ${fmt(p.value)}`).join(', ')}>
      <circle cx="60" cy="60" r="57" className="c-donut__outer" strokeDasharray={`${outer * 0.72} ${outer}`} transform="rotate(-50 60 60)" />
      <circle cx="60" cy="60" r={r} className="c-donut__track" />
      {total > 0 && parts.map((p) => {
        const len = (p.value / total) * c;
        const el = (
          <circle key={p.label} cx="60" cy="60" r={r} className={`c-donut__arc t-${p.tone}`}
            strokeDasharray={`${Math.max(0, len - 1.2)} ${c}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" />
        );
        offset += len;
        return el;
      })}
      <circle cx="60" cy="60" r="29" className="c-donut__inner" />
      <text x="60" y="59" textAnchor="middle" className="c-donut__value">{center}</text>
      <text x="60" y="71" textAnchor="middle" className="c-svg__label">{caption}</text>
    </svg>
  );
}

/** Nuqtali progress chizig'i */
export function DotProgress({ value, cells = 30, tone = 'green' }) {
  const filled = Math.round(Math.min(1, Math.max(0, value)) * cells);
  const step = 8;
  return (
    <svg viewBox={`0 0 ${cells * step} ${step}`} className="c-svg c-dotprog" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      {Array.from({ length: cells }, (_, i) => (
        <circle key={i} cx={i * step + step / 2} cy={step / 2} r={2.8} className={i < filled ? `t-${tone}` : 'c-off'} />
      ))}
    </svg>
  );
}
