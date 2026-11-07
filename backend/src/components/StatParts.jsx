// Statistika sahifalarining umumiy qismlari (server komponentlari).
import Link from 'next/link';
import { Icon } from './ui';

export function Card({ icon, tone = 'blue', title, href, id, className = '', children }) {
  return (
    <section id={id} className={`f-card ${className}`}>
      <header className="f-card__head">
        <span className={`f-ic t-text-${tone}`}><Icon name={icon} /></span>
        <h2>{title}</h2>
        {href && <Link href={href} className="f-card__go" aria-label={`${title}: batafsil`}><Icon name="right" /></Link>}
      </header>
      <div className="f-card__body">{children}</div>
    </section>
  );
}

export function GscState({ error }) {
  return (
    <div className="f-gsc">
      <Icon name={error ? 'alert' : 'globe'} />
      {error
        ? <p><b>Google ma’lumotini olib bo‘lmadi.</b> {error}</p>
        : <p><b>Google Search Console ulanmagan.</b> Backend sozlamasiga <code>GSC_SITE_URL</code> va <code>GSC_CREDENTIALS</code> qo‘shing.</p>}
    </div>
  );
}

/** Havolalardan iborat tanlagich: tanlov URL'da saqlanadi, sahifani ulashish mumkin */
export function LinkTabs({ items, label }) {
  return (
    <nav className="f-seg" aria-label={label}>
      {items.map((t) => (
        <Link key={t.href} href={t.href} scroll={false} className={t.active ? 'is-active' : ''} aria-current={t.active ? 'true' : undefined}>{t.label}</Link>
      ))}
    </nav>
  );
}

export function StatHead({ title, desc, demo, children }) {
  return (
    <header className="f-head">
      <div>
        <Link href="/admin" className="s-back"><Icon name="back" />Boshqaruv paneli</Link>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      <div className="f-head__side">
        {demo && <span className="f-demo" title="Bu raqamlar namuna, haqiqiy statistika emas"><Icon name="info" />Demo ma’lumotlar</span>}
        {children}
      </div>
    </header>
  );
}

/** Ko'rsatkich: son, o'zgarish, ixtiyoriy havola (bosilganda filtr yoki ro'yxat ochiladi) */
export function Kpi({ label, tone, value, trend, sub, href, active }) {
  const inner = (
    <>
      <span className="s-kpi__label">{tone && <i className={`t-${tone}`} />}{label}</span>
      <b className="s-kpi__value">{value}</b>
      {trend}
      {sub && <small className="s-kpi__sub">{sub}</small>}
    </>
  );
  return href
    ? <Link href={href} scroll={false} className={`s-kpi s-kpi--link${active ? ' is-active' : ''}`} aria-current={active ? 'true' : undefined}>{inner}</Link>
    : <div className="s-kpi">{inner}</div>;
}

export function LinkPager({ page, pages, hrefOf }) {
  if (pages <= 1) return null;
  return (
    <nav className="s-pager" aria-label="Sahifalar">
      {page > 1
        ? <Link href={hrefOf(page - 1)} scroll={false} className="a-iconbtn" aria-label="Oldingi"><Icon name="left" /></Link>
        : <span className="a-iconbtn s-pager__off" aria-hidden="true"><Icon name="left" /></span>}
      <span>{page} / {pages}</span>
      {page < pages
        ? <Link href={hrefOf(page + 1)} scroll={false} className="a-iconbtn" aria-label="Keyingi"><Icon name="right" /></Link>
        : <span className="a-iconbtn s-pager__off" aria-hidden="true"><Icon name="right" /></span>}
    </nav>
  );
}

/** Ro'yxat ichidan qidirish: tanlangan davr va filtrlar saqlanadi */
export function TableSearch({ action, hidden, value, placeholder }) {
  return (
    <form action={action} className="s-search" role="search">
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <Icon name="search" />
      <input type="search" name="q" defaultValue={value} placeholder={placeholder} aria-label={placeholder} />
    </form>
  );
}

/** Ulush chizig'i: jadval ichida qator qanchalik katta ekanini ko'rsatadi */
export function ShareBar({ value, total, tone = 'blue', showPct = false }) {
  const p = total ? Math.min(100, (value / total) * 100) : 0;
  const text = `${p.toFixed(1).replace('.', ',')}%`;
  const bar = (
    <span className="s-share" title={text}>
      <i className={`t-${tone}`} style={{ width: `${Math.max(p, value ? 2 : 0)}%` }} />
    </span>
  );
  return showPct ? <span className="s-sharerow">{bar}<small>{text}</small></span> : bar;
}
