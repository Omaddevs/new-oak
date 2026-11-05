// Boshqaruv paneli grafiklari: nuqtalardan iborat SVG (server komponentlari, JS talab qilmaydi).

const STEP = 8;
const R = 2.6;

/** Kichik ustunli grafik: har bir qiymat — pastdan yuqoriga to'ldirilgan nuqtalar ustuni */
export function DotColumns({ values, rows = 8, tone = 'blue', label }) {
  const max = Math.max(1, ...values);
  const w = values.length * STEP;
  const h = rows * STEP;
  return (
    <svg className={`d-dots d-dots--${tone}`} viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={label}>
      {values.map((v, c) => {
        const filled = v > 0 ? Math.max(1, Math.round((v / max) * rows)) : 0;
        return Array.from({ length: rows }, (_, r) => (
          <circle key={`${c}-${r}`} cx={c * STEP + STEP / 2} cy={h - r * STEP - STEP / 2} r={R} className={r < filled ? 'on' : 'off'} />
        ));
      })}
    </svg>
  );
}

/**
 * Katta grafik: o'tgan davrlar rangli (qator darajasi o'rtachaga nisbatan: yuqori / o'rtacha / past),
 * kelgusi davrlar — kulrang prognoz. `today` — oxirgi o'tgan ustundan keyingi chiziq.
 */
export function ForecastDots({ columns: periods, rows = 13, average, labels, sub = 4 }) {
  const max = Math.max(1, average * 1.6, ...periods.map((c) => c.value));
  // Har bir davr `sub` ta ingichka ustun: grafik zich va o'lchami doimiy bo'ladi
  const columns = periods.flatMap((c) => Array.from({ length: sub }, () => c));
  const step = 11;
  const r = 3.3;
  const top = 6;
  const plotH = rows * step;
  const w = columns.length * step;
  const h = top + plotH + 26;
  const past = periods.filter((c) => !c.future).length * sub;
  const lineX = past * step;
  const xOf = (period) => (period * sub + sub / 2) * step;

  const toneOf = (row) => {
    const level = ((row + 1) / rows) * max;
    if (level > average * 1.15) return 'hi';
    if (level > average * 0.6) return 'mid';
    return 'lo';
  };

  return (
    <svg className="d-forecast" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMinYMin meet" role="img"
      aria-label={periods.filter((c) => !c.future).map((c) => `${c.label}: ${c.value}`).join(', ')}>
      {columns.map((col, c) => {
        const filled = col.value > 0 ? Math.max(1, Math.round((col.value / max) * rows)) : 0;
        return Array.from({ length: rows }, (_, row) => {
          let cls = 'off';
          if (row < filled) cls = col.future ? 'proj' : toneOf(row);
          return <circle key={`${c}-${row}`} cx={c * step + step / 2} cy={top + plotH - row * step - step / 2} r={r} className={cls} />;
        });
      })}
      {past > 0 && past < columns.length && (
        <line x1={lineX} x2={lineX} y1={top} y2={top + plotH + 6} className="d-forecast__line" />
      )}
      {labels.map((l) => (
        <text key={l.index} x={l.index === 0 ? 2 : l.index === periods.length - 1 ? w - 2 : xOf(l.index)} y={h - 6}
          textAnchor={l.index === 0 ? 'start' : l.index === periods.length - 1 ? 'end' : 'middle'}
          className={l.strong ? 'is-strong' : ''}>
          {l.text}
        </text>
      ))}
    </svg>
  );
}

/** Gorizontal nuqtali chiziq: kontent tarkibi kartasi uchun */
export function DotBar({ value, max, cells = 24, tone = 'blue' }) {
  const filled = value > 0 ? Math.max(1, Math.round((value / Math.max(1, max)) * cells)) : 0;
  const w = cells * STEP;
  return (
    <svg className={`d-dots d-dots--${tone}`} viewBox={`0 0 ${w} ${STEP}`} width="100%" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      {Array.from({ length: cells }, (_, i) => (
        <circle key={i} cx={i * STEP + STEP / 2} cy={STEP / 2} r={R} className={i < filled ? 'on' : 'off'} />
      ))}
    </svg>
  );
}
