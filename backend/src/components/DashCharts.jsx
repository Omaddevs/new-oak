// Boshqaruv paneli grafiklari (server komponentlari, brauzerda JS talab qilmaydi).
// Ranglar CSS'da: .t-blue, .t-navy, .t-green, .t-pink, .t-orange, .t-gray

const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const pctOf = (v, total) => (total ? Math.round((v / total) * 100) : 0);

/** Segmentli chiziq: har bir bo'lak ulushi + foizi (FinManage "Total income") */
export function SegmentBars({ segments }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  // Eng katta bo'lak ustida qora yorliq: aniq son (foiz o'rniga)
  const lead = total ? segments.reduce((b, s) => (s.value > b.value ? s : b), segments[0]) : null;
  return (
    <div className="c-seg">
      <div className="c-seg__bars">
        {segments.map((s) => (
          <div key={s.label} className="c-seg__part" style={{ flexGrow: total ? Math.max(s.value, total * 0.08) : 1 }}>
            {s === lead
              ? <span className="c-seg__tip">{fmt(s.value)}{s.unit ?? ''}</span>
              : <span className="c-seg__pct">{pctOf(s.value, total)}%</span>}
            <span className={`c-seg__bar ${total ? `t-${s.tone}` : "c-seg__bar--off"}`} title={`${s.label}: ${fmt(s.value)}`} />
          </div>
        ))}
      </div>
      <Legend items={segments} />
    </div>
  );
}

export function Legend({ items }) {
  return (
    <ul className="c-legend">
      {items.map((s) => <li key={s.label}><i className={`t-${s.tone}`} />{s.label}</li>)}
    </ul>
  );
}

/** Nuqtali guruhlar: har bir guruh — bir nechta nuqta ustuni, tepasida ulushi (FinManage "Net saving") */
export function DotGroups({ groups, rows = 7, cols = 7 }) {
  const step = 9;
  const gap = 14;
  const total = groups.reduce((s, g) => s + g.value, 0);
  const gw = cols * step;
  const w = groups.length * gw + (groups.length - 1) * gap;
  const h = rows * step + 18;
  const max = Math.max(1, ...groups.flatMap((g) => g.series));
  return (
    <div className="c-dotgroups">
      <svg viewBox={`0 0 ${w} ${h}`} className="c-svg" role="img" aria-label={groups.map((g) => `${g.label}: ${fmt(g.value)}`).join(', ')}>
        {groups.map((g, gi) => {
          const x0 = gi * (gw + gap);
          const series = g.series.slice(-cols);
          return (
            <g key={g.label}>
              <text x={x0} y={10} className="c-svg__pct">{pctOf(g.value, total)}%</text>
              {Array.from({ length: cols }, (_, c) => {
                const v = series[c] ?? 0;
                const filled = v > 0 ? Math.max(1, Math.round((v / max) * rows)) : 0;
                return Array.from({ length: rows }, (_, r) => (
                  <circle key={`${c}-${r}`} cx={x0 + c * step + step / 2} cy={h - r * step - step / 2} r={2.6}
                    className={r < filled ? `t-${g.tone}` : 'c-off'} />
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

/** Silliq chiziqli grafik (FinManage "Total expenses") */
export function LineChart({ points, tone = 'pink' }) {
  const w = 300;
  const h = 96;
  const pad = 10;
  const max = Math.max(1, ...points.map((p) => p.value));
  const xs = (i) => pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1);
  const ys = (v) => h - 22 - (v / max) * (h - 34);
  const pts = points.map((p, i) => [xs(i), ys(p.value)]);
  // Catmull-Rom → Bezier: nuqtalardan o'tuvchi silliq chiziq
  const d = pts.map(([x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [x0, y0] = pts[i - 2] ?? pts[i - 1];
    const [x1, y1] = pts[i - 1];
    const [x3, y3] = pts[i + 1] ?? [x, y];
    return `C${x1 + (x - x0) / 6},${y1 + (y - y0) / 6} ${x - (x3 - x1) / 6},${y - (y3 - y1) / 6} ${x},${y}`;
  }).join(' ');
  const top = points.reduce((b, p, i) => (p.value > points[b].value ? i : b), 0);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="c-svg c-line" role="img" aria-label={points.map((p) => `${p.label}: ${fmt(p.value)}`).join(', ')}>
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={pad} x2={w - pad} y1={h - 22 - f * (h - 34)} y2={h - 22 - f * (h - 34)} className="c-grid" />)}
      <path d={d} className={`c-line__path t-${tone}`} />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === top ? 4 : 2.6} className={`c-line__dot t-${tone}${i === top ? ' is-top' : ''}`} />)}
      {points.map((p, i) => <text key={i} x={xs(i)} y={h - 4} textAnchor="middle" className="c-svg__label">{p.label}</text>)}
    </svg>
  );
}

/** Ko'zgu ustunlar: yuqorida bir ko'rsatkich, pastda boshqasi (FinManage "My balance") */
export function MirrorBars({ columns, labels, upTone = 'blue' }) {
  const w = 300;
  const h = 120;
  const mid = 58;
  const step = w / columns.length;
  const bw = Math.min(6, step * 0.45);
  const max = Math.max(1, ...columns.flatMap((c) => [c.up, c.down]));
  const last = columns.length - 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="c-svg" role="img" aria-label={columns.map((c) => `${c.label}: ${c.up} / ${c.down}`).join(', ')}>
      {columns.map((c, i) => {
        const x = i * step + (step - bw) / 2;
        const up = Math.max(2, (c.up / max) * (mid - 6));
        const down = Math.max(2, (c.down / max) * (mid - 18));
        return (
          <g key={i}>
            <rect x={x} y={mid - up} width={bw} height={up} rx={bw / 2} className={c.up ? `t-${upTone}${i === last ? '' : ' is-soft'}` : 'c-off'} />
            <rect x={x} y={mid + 3} width={bw} height={down} rx={bw / 2} className={c.down ? 't-gray' : 'c-off'} />
          </g>
        );
      })}
      {labels.map((l) => <text key={l.index} x={l.index * step + step / 2} y={h - 3} textAnchor="middle" className="c-svg__label">{l.text}</text>)}
    </svg>
  );
}

/** Ustma-ust ustunlar + eng so'nggi ustun uchun izoh oynasi (FinManage "Cash flow overview") */
export function StackedBars({ columns, series }) {
  const w = 520;
  const h = 210;
  const left = 4;
  const right = 46;
  const bottom = 20;
  const plotH = h - bottom - 8;
  const step = (w - left - right) / columns.length;
  const bw = step * 0.62;
  const totals = columns.map((c) => c.parts.reduce((s, v) => s + v, 0));
  // Tepada izoh oynasi uchun joy qoladi: eng baland ustun balandlikning ~65% ida
  const max = niceMax(Math.max(4, Math.max(...totals) * 1.45));
  const hi = totals.reduce((b, t, i) => (t > totals[b] ? i : b), 0);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div className="c-stack">
      <svg viewBox={`0 0 ${w} ${h}`} className="c-svg" role="img"
        aria-label={columns.map((c, i) => `${c.label}: ${fmt(totals[i])}`).join(', ')}>
        {ticks.map((t) => {
          const y = 8 + plotH - t * plotH;
          return (
            <g key={t}>
              <line x1={left} x2={w - right + 6} y1={y} y2={y} className="c-grid" />
              <text x={w - 2} y={y + 3} textAnchor="end" className="c-svg__label">{short(max * t)}</text>
            </g>
          );
        })}
        {columns.map((c, i) => {
          let y = 8 + plotH;
          const x = left + i * step + (step - bw) / 2;
          return (
            <g key={c.label} className={i === hi ? 'is-hi' : 'is-dim'}>
              {c.parts.map((v, si) => {
                const bh = (v / max) * plotH;
                if (bh <= 0) return null;
                y -= bh;
                return (
                  <rect key={si} x={x} y={y + 1} width={bw} height={Math.max(0, bh - 2)} rx={5}
                    className={`t-${series[si].tone}`} />
                );
              })}
              <text x={x + bw / 2} y={h - 4} textAnchor="middle" className="c-svg__label">{c.label}</text>
            </g>
          );
        })}
      </svg>
      {totals[hi] > 0 && (
        <div className={`c-tip${hi >= columns.length / 2 ? " c-tip--left" : ""}`} style={{ left: `${((left + hi * step + (hi >= columns.length / 2 ? (step - bw) / 2 : (step + bw) / 2)) / w) * 100}%` }}>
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
  return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((m) => m >= v);
};
const short = (v) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(Math.round(v * 10) / 10).replace('.', ','));

/** Donut: ulushlar halqasi va markazda jami (FinManage "Spending overview") */
export function Donut({ parts, center, caption }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const r = 46;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg viewBox="0 0 120 120" className="c-svg c-donut" role="img" aria-label={parts.map((p) => `${p.label}: ${fmt(p.value)}`).join(', ')}>
      <circle cx="60" cy="60" r={r} className="c-donut__track" />
      {total > 0 && parts.map((p) => {
        const len = (p.value / total) * c;
        const el = (
          <circle key={p.label} cx="60" cy="60" r={r} className={`c-donut__arc t-${p.tone}`}
            strokeDasharray={`${Math.max(0, len - 1.5)} ${c}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" />
        );
        offset += len;
        return el;
      })}
      <circle cx="60" cy="60" r="31" className="c-donut__hole" />
      <text x="60" y="59" textAnchor="middle" className="c-donut__value">{center}</text>
      <text x="60" y="72" textAnchor="middle" className="c-svg__label">{caption}</text>
    </svg>
  );
}

/** Nuqtali progress chizig'i (FinManage "My goal") */
export function DotProgress({ value, cells = 26, tone = 'green' }) {
  const filled = Math.round(Math.min(1, Math.max(0, value)) * cells);
  const step = 8;
  return (
    <svg viewBox={`0 0 ${cells * step} ${step}`} className="c-svg c-dotprog" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      {Array.from({ length: cells }, (_, i) => (
        <circle key={i} cx={i * step + step / 2} cy={step / 2} r={2.7} className={i < filled ? `t-${tone}` : 'c-off'} />
      ))}
    </svg>
  );
}
