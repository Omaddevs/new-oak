import { useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Icon from './Icon';
import { Pager } from './DefenseList';
import { PRESS_LISTS } from '../data/press';

const PER_PAGE = 10;

/** Qidiruv uchun: kichik harf + turli apostroflarni bittaga keltirish */
const norm = (s) => s.toLowerCase().replace(/[‘’ʻʼ`´']/g, '\'').replace(/\s+/g, ' ');
const yearOf = (d) => d.slice(-4);

/** oak.uz/pages/N — saytning o'z sahifasida ochiladi; boshqa havola (PDF va h.k.) — yangi oynada */
const materialHref = (href) => {
  const m = String(href).match(/^https?:\/\/(?:www\.)?oak\.uz\/pages\/(\d{1,7})\/?$/i);
  return m ? `/material/${m[1]}` : null;
};

function CardLink({ item, children, ...rest }) {
  const { pathname, search } = useLocation();
  const to = materialHref(item.href);
  return to
    ? <Link to={to} state={{ from: pathname + search }} {...rest}>{children}</Link>
    : <a href={item.href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
}

function PressCard({ item }) {
  const [broken, setBroken] = useState(false);
  const showImg = item.img && !broken;
  const showText = item.text && item.text !== item.title;
  return (
    <article className={`pcard${showImg ? ' pcard--img' : ''}`}>
      {showImg && (
        <CardLink item={item} className="pcard__media" tabIndex={-1} aria-hidden="true">
          <img src={item.img} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
        </CardLink>
      )}
      <div className="pcard__body">
        <span className="pcard__date"><Icon name="calendar" size="sm" />{item.date}</span>
        <h3 className="pcard__title">
          <CardLink item={item}>{item.title}</CardLink>
        </h3>
        {showText && <p className="pcard__text">{item.text}</p>}
        <CardLink item={item} className="pcard__more">
          Batafsil <Icon name={materialHref(item.href) ? 'chevronR' : 'external'} size="sm" />
        </CardLink>
      </div>
    </article>
  );
}

/** Matbuot materiallari ro'yxati (oak.uz/page/18): qidiruv, yil bo'yicha filtr, sahifalash (?sahifa=N) */
export default function PressList({ block }) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');

  const source = PRESS_LISTS[block.list] ?? PRESS_LISTS[18];
  const all = useMemo(() => source.map((it) => ({ ...it, hay: norm(`${it.title} ${it.text}`) })), [source]);
  const years = useMemo(() => [...new Set(all.map((it) => yearOf(it.date)))], [all]);

  const q = norm(query.trim());
  const shown = all.filter((it) => (!year || yearOf(it.date) === year) && (!q || it.hay.includes(q)));
  const last = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const page = Math.min(last, Math.max(1, Number(params.get('sahifa')) || 1));
  const items = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const setPage = (n, scroll = true) => {
    const next = new URLSearchParams(params);
    if (n > 1) next.set('sahifa', String(n)); else next.delete('sahifa');
    setParams(next, { replace: !scroll });
    if (scroll) document.querySelector('.plist')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const onQuery = (v) => { setQuery(v); if (page > 1) setPage(1, false); };
  const onYear = (y) => { setYear(y); if (page > 1) setPage(1, false); };
  const reset = () => { setQuery(''); setYear(''); if (page > 1) setPage(1, false); };

  return (
    <section className="plist dlist" aria-label={block.title}>
      <div className="ifaq__tools">
        <label className="nfield nfield--search">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={block.searchLabel ?? 'Matbuot materiallaridan izlash'}
            aria-label={block.searchLabel ?? 'Matbuot materiallaridan izlash'}
          />
        </label>
        {years.length > 1 && (
          <div className="ifaq__chips" role="group" aria-label="Yil">
            <button type="button" className={`ifaq__chip${year ? '' : ' is-active'}`} aria-pressed={!year} onClick={() => onYear('')}>
              Barchasi <em>{all.length}</em>
            </button>
            {years.map((y) => (
              <button
                key={y}
                type="button"
                className={`ifaq__chip${year === y ? ' is-active' : ''}`}
                aria-pressed={year === y}
                onClick={() => onYear(year === y ? '' : y)}
              >
                {y} <em>{all.filter((it) => yearOf(it.date) === y).length}</em>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="nresult" role="status">
        <span>
          Topildi: <b>{shown.length}</b> ta material
          {last > 1 && <> · sahifa <b>{page}</b> / {last}</>}
        </span>
        <span className="ifaq__actions">
          {(q || year) && <button type="button" onClick={reset}>Tozalash <Icon name="close" size="sm" /></button>}
          <a href={block.source} target="_blank" rel="noopener noreferrer">
            Manba: oak.uz <Icon name="external" size="sm" />
          </a>
        </span>
      </div>

      {items.length > 0 ? (
        <div className="dlist__items">
          {items.map((it) => <PressCard key={it.href} item={it} />)}
        </div>
      ) : (
        <div className="nempty">
          <Icon name="search" />
          <p>Hech narsa topilmadi. Boshqa so‘z bilan izlab ko‘ring.</p>
        </div>
      )}

      <Pager page={page} last={last} onChange={(n) => setPage(n)} />
    </section>
  );
}
