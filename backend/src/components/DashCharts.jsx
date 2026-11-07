// Boshqaruv paneli grafiklari (server komponentlari, brauzerda JS talab qilmaydi).
// Ranglar CSS'da: .t-blue, .t-ink, .t-green, .t-pink, .t-violet, .t-yellow, .t-gray

const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const pctOf = (v, total) => (total ? Math.round((v / total) * 100) : 0);

/** O'zgarish foizi. Oldingi davr 0 bo'lsa foiz hisoblanmaydi */
export function Trend({ cur, prev, suffix, invert = false }) {
  if (!prev) return <span className="f-trend"><em className="is-flat">{cur ? 'yangi' : '0%'}</em> {suffix}</span>;
  const p = ((cur - prev) / prev) * 100;
  // invert: kamayish yaxshi (masalan, Google'dagi o'rin)
  const good = invert ? p < 0 : p > 0;
  const tone = p === 0 ? 'is-flat' : good ? 'is-up' : 'is-down';
  return <span className="f-trend"><em className={tone}>{p > 0 ? '+' : ''}{p.toFixed(1).replace('.', ',')}%</em> {suffix}</span>;
}

export function Legend({ items, className = '' }) {
  return (
    <ul className={`c-legend ${className}`}>
      {items.map((s) => <li key={s.label}><i className={`t-${s.tone}`} />{s.label}</li>)}
    </ul>
  );
}

/** Nuqtalardan o'tuvchi silliq chiziq (Catmull-Rom → Bezier) */
export function smooth(pts, from, to) {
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

/** To'lqin: yuqorida kelganlar, pastda yopilganlar; eng baland ustunlar to'q rangda */
export function MirrorBars({ columns, labels, w = 300, h = 128, maxBar = 5 }) {
  const mid = h / 2;
  const step = w / columns.length;
  const bw = Math.min(maxBar, step * 0.5);
  const max = Math.max(1, ...columns.flatMap((c) => [c.up, c.down]));
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="c-svg" role="img" aria-label={columns.map((c) => `${c.label}: ${c.up} / ${c.down}`).join(', ')}>
      {columns.map((c, i) => {
        const x = i * step + (step - bw) / 2;
        const up = Math.max(2, (c.up / max) * (mid - 6));
        const down = Math.max(2, (c.down / max) * (mid - 20));
        return (
          <g key={i}>
            <title>{`${c.title ?? c.label}: ${fmt(c.up)} kelgan, ${fmt(c.down)} yopilgan`}</title>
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
export function StackedBars({ columns, series, highlight, selected, onSelect, onPreview, money = '', w = 560, h = 236, labelEvery = 1 }) {
  const right = 54;
  const bottom = 20;
  const top = 8;
  const plotH = h - bottom - top;
  const step = (w - right) / columns.length;
  const bw = step * 0.8;
  const totals = columns.map((c) => c.parts.reduce((s, v) => s + v, 0));
  // Tepada izoh oynasi uchun joy qoladi
  const max = niceMax(Math.max(5, Math.max(...totals) * 1.7));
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
                  <rect key={si} x={x} y={y + 1.5} width={bw} height={Math.max(1, bh - 3)} rx={Math.min(6, bw / 2)}
                    className={i === hi ? '' : `t-${series[si].tone} is-pale`}
                    fill={i === hi ? `url(#c-hatch-${series[si].tone})` : undefined} />
                );
              })}
              {(i === hi || (columns.length - 1 - i) % labelEvery === 0) && <text x={x + bw / 2} y={h - 4} textAnchor="middle" className={`c-svg__label${i === hi ? ' is-strong' : ''}`}>{c.label}</text>}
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
