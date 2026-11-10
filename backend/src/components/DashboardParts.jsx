// Boshqaruv paneli kartalari va grafiklari (server komponentlari). Ranglar dashboard.css dagi .n-c1 … .n-c5 ketma-ketligidan.
import Link from 'next/link';
import { smooth } from './DashCharts';
import { Icon } from './ui';

const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const pct = (v, total) => (total ? (v / total) * 100 : 0);
const pctText = (v, total) => `${pct(v, total).toFixed(1).replace('.0', '').replace('.', ',')}%`;

export function NCard({ title, href, className = '', children }) {
  return (
    <section className={`n-card ${className}`}>
      <header className="n-card__head">
        <h2>{title}</h2>
        {href && <Link href={href} className="n-card__more" aria-label={`${title}: batafsil`} title="Batafsil"><Icon name="more" /></Link>}
      </header>
      {children}
    </section>
  );
}

/** Pastki qator: oldingi davr qiymati va batafsil havolasi */
export function NFoot({ text, href, label }) {
  return (
    <footer className="n-foot">
      <span>{text}</span>
      {href && <Link href={href} aria-label={label} title="Batafsil"><Icon name="arrowRight" /></Link>}
    </footer>
  );
}

/** Kichik ustunlar: bitta qator, ko'k gradient */
export function MiniBars({ items }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="n-mini" role="img" aria-label={items.map((i) => `${i.title}: ${fmt(i.value)}`).join(', ')}>
      {items.map((i) => (
        <span key={i.title} title={`${i.title}: ${fmt(i.value)}`} style={{ height: `${Math.max(6, (i.value / max) * 100)}%` }} />
      ))}
    </div>
  );
}

/** Karta tubiga tegib turuvchi to'lqin */
export function WaveArea({ points, caption }) {
  const w = 340;
  const h = 96;
  const top = 12;
  const max = Math.max(1, ...points.map((p) => p.value));
  const min = Math.min(...points.map((p) => p.value));
  const span = Math.max(1, max - min);
  const pts = points.map((p, i) => [(i * w) / Math.max(1, points.length - 1), top + (1 - (p.value - min) / span) * 34]);
  const line = pts.length > 1 ? smooth(pts, 0, pts.length - 1) : '';
  return (
    <div className="n-wave">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={points.map((p) => `${p.label}: ${fmt(p.value)}`).join(', ')}>
        {line && <path d={`${line} L${w},${h} L0,${h} Z`} className="n-wave__area" />}
        {line && <path d={line} className="n-wave__line" vectorEffect="non-scaling-stroke" />}
      </svg>
      <p>{caption}</p>
    </div>
  );
}

/** Halqa: qismlar orasida bo'sh joy, markazda jami */
export function Ring({ parts, center, caption }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  let offset = 0;
  return (
    <svg viewBox="0 0 100 100" className="n-ring" role="img" aria-label={parts.map((p) => `${p.label}: ${fmt(p.value)}`).join(', ')}>
      <circle cx="50" cy="50" r="42" pathLength="100" className="n-ring__track" />
      {total > 0 && parts.filter((p) => p.value > 0).map((p) => {
        const len = pct(p.value, total);
        const el = (
          <circle key={p.label} cx="50" cy="50" r="42" pathLength="100" className={`n-ring__arc ${p.color}`}
            strokeDasharray={`${Math.max(0.4, len - 1.2)} 100`} strokeDashoffset={-offset} transform="rotate(-90 50 50)">
            <title>{`${p.label}: ${fmt(p.value)}`}</title>
          </circle>
        );
        offset += len;
        return el;
      })}
      <text x="50" y={caption ? 50 : 56} textAnchor="middle" className="n-ring__value">{center}</text>
      {caption && <text x="50" y="63" textAnchor="middle" className="n-ring__cap">{caption}</text>}
    </svg>
  );
}

/** Rang belgili ro'yxat: nom va o'ng tomonda qiymat */
export function KeyList({ items }) {
  return (
    <ul className="n-keys">
      {items.map((i) => (
        <li key={i.label}>
          <i className={i.color} />
          <span title={i.label}>{i.label}</span>
          <b>{i.text}</b>
        </li>
      ))}
    </ul>
  );
}

/** Bir butunning qismlari: baland bloklar, kengligi ulushga teng */
export function ShareBlocks({ parts }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <div className="n-blocks" role="img" aria-label={parts.map((p) => `${p.label}: ${pctText(p.value, total)}`).join(', ')}>
      {parts.filter((p) => p.value > 0).map((p) => (
        <span key={p.label} className={p.color} title={`${p.label}: ${fmt(p.value)} (${pctText(p.value, total)})`} style={{ flexGrow: p.value }} />
      ))}
    </div>
  );
}

/** Ochiq yoy: oq qism — birinchi ulush, och qism — qolgani */
export function Gauge({ share, value, caption }) {
  const arc = 'M21.07,128.73 A84,84 0 1 1 178.93,128.73';
  return (
    <div className="n-gauge">
      <svg viewBox="0 0 200 140" aria-hidden="true">
        <path d={arc} pathLength="100" className="n-gauge__track" />
        {share > 0 && <path d={arc} pathLength="100" className="n-gauge__fill" strokeDasharray={`${Math.min(100, share * 100)} 100`} />}
      </svg>
      <div className="n-gauge__text"><b>{value}</b><span>{caption}</span></div>
    </div>
  );
}

/** Oylik ustma-ust ustunlar: orqasida och yo'lak */
export function StackColumns({ columns, series }) {
  const max = Math.max(1, ...columns.map((c) => c.parts.reduce((s, v) => s + v, 0)));
  return (
    <>
      <ol className="n-stack">
        {columns.map((c) => {
          const detail = series.map((s, i) => `${c.parts[i]} ${s.label.toLowerCase()}`).join(', ');
          return (
            <li key={c.key} title={`${c.title}: ${detail}`} aria-label={`${c.title}: ${detail}`}>
              <span className="n-stack__track">
                {c.parts.map((v, i) => (v > 0 ? <i key={series[i].label} className={series[i].color} style={{ height: `${(v / max) * 92}%` }} /> : null))}
              </span>
              <small>{c.label}</small>
            </li>
          );
        })}
      </ol>
      <ul className="n-legend">
        {series.map((s) => <li key={s.label}><i className={s.color} />{s.label}</li>)}
      </ul>
    </>
  );
}

/** Issiqlik xaritasi: qatorlar — haftalar, ustunlar — hafta kunlari. Bir rang, och → to'q */
export function WeekHeat({ rows, days }) {
  // Daraja eng kam va eng ko'p kun orasida: qiymatlar bir-biriga yaqin bo'lsa ham farq ko'rinadi
  const values = rows.flatMap((r) => r.cells.map((c) => c.value ?? 0)).filter((v) => v > 0);
  const min = values.length ? Math.min(...values) : 0;
  const span = values.length ? Math.max(...values) - min : 0;
  const level = (v) => (v ? (span ? Math.min(5, Math.floor(((v - min) / span) * 5) + 1) : 3) : 0);
  return (
    <div className="n-heat">
      <div className="n-heat__grid">
        {rows.map((r) => (
          <div key={r.label} className="n-heat__row">
            <span className="n-heat__label">{r.label}</span>
            {r.cells.map((c) => (
              <span
                key={c.date}
                className={c.value === null ? 'n-heat__cell is-empty' : `n-heat__cell n-h${level(c.value)}`}
                title={c.value === null ? undefined : `${c.title}: ${fmt(c.value)} köriş`}
              />
            ))}
          </div>
        ))}
        <div className="n-heat__row n-heat__row--days">
          <span className="n-heat__label" />
          {days.map((d) => <small key={d}>{d}</small>)}
        </div>
      </div>
      <p className="n-heat__scale" aria-hidden="true">Kam {[1, 2, 3, 4, 5].map((l) => <i key={l} className={`n-h${l}`} />)} Köp</p>
    </div>
  );
}

/** Reyting: nom, son va eng kattasiga nisbatan chiziq. code bo'lsa nom oldida nishon (davlat kodi) */
export function RankBars({ items }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="n-rank">
      {items.map((i) => (
        <li key={i.key}>
          <p>
            {i.code && <em>{i.code}</em>}
            <span title={i.label}>{i.label}</span>
            <b>{fmt(i.value)}</b>
          </p>
          <span className="n-rank__track" role="img" aria-label={`${i.label}: ${fmt(i.value)}`}>
            <i style={{ width: `${Math.max(2, (i.value / max) * 100)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
