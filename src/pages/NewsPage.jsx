import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import PageAside from '../components/PageAside';
import NewsStats from '../components/NewsStats';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { ALL_NEWS, NEWS_TYPES, newsUrl } from '../data/news';

const PER_PAGE = 9;

/** "31.10.2026" -> "2026-10-31" (input[type=date] formati) */
const toIso = (d) => d.split('.').reverse().join('-');
const typeLabel = (v) => (v === 'elon' ? 'E’lon' : 'Yangilik');

const MIN_DATE = ALL_NEWS.reduce((m, n) => (toIso(n.date) < m ? toIso(n.date) : m), '9999-12-31');
const MAX_DATE = ALL_NEWS.reduce((m, n) => (toIso(n.date) > m ? toIso(n.date) : m), '0000-01-01');

function NewsCard({ item }) {
  const to = newsUrl(item);
  return (
    <article className="ncard">
      <Link to={to} className="ncard__media">
        <span className="nframe">
          {item.image ? (
            <img src={item.image} alt={item.title} loading="lazy" className="nthumb" />
          ) : (
            <span className="nthumb nthumb--empty"><img src="/logo.png" alt="" /></span>
          )}
        </span>
        <span className="ncard__tag">{typeLabel(item.type)}</span>
      </Link>
      <div className="ncard__body">
        <h3 className="ncard__title"><Link to={to}>{item.title}</Link></h3>
        <div className="ncard__meta">
          <span><Icon name="calendar" />{item.date}</span>
          <NewsStats views={item.views} likes={item.likes} />
        </div>
      </div>
    </article>
  );
}

function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <nav className="pager" aria-label="Sahifalar">
      <button className="pager__btn" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Oldingi">
        <Icon name="chevronR" className="flip" />
      </button>
      {nums.map((n) => (
        <button key={n} className={`pager__btn ${n === page ? 'is-active' : ''}`} onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined}>
          {n}
        </button>
      ))}
      <button className="pager__btn" disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Keyingi">
        <Icon name="chevronR" />
      </button>
    </nav>
  );
}

export default function NewsPage() {
  const [params, setParams] = useSearchParams();

  const q = params.get('q') || '';
  const type = params.get('tur') || '';
  const from = params.get('dan') || MIN_DATE;
  const to = params.get('gacha') || MAX_DATE;
  const page = Math.max(1, Number(params.get('sahifa')) || 1);

  /** Filtr o'zgarganda URL yangilanadi (sahifa 1 ga qaytadi) */
  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'sahifa') next.delete('sahifa');
    setParams(next, { replace: key !== 'sahifa' });
    if (key === 'sahifa') window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ALL_NEWS.filter((n) => {
      const iso = toIso(n.date);
      if (type && n.type !== type) return false;
      if (iso < from || iso > to) return false;
      if (needle && !(`${n.title} ${n.excerpt}`.toLowerCase().includes(needle))) return false;
      return true;
    });
  }, [q, type, from, to]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const title = type === 'elon' ? 'E’lonlar' : 'Yangiliklar';
  const activeHref = type === 'elon' ? '/yangiliklar?tur=elon' : '/yangiliklar';
  useDocumentTitle(title);
  const hasFilters = q || type || params.get('dan') || params.get('gacha');

  return (
    <>
      <PageBanner title={title} crumbs={[{ title: 'Axborot xizmati' }, { title }]} />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <div className="npage__main">
            {/* Filtrlar */}
            <div className="nfilters">
              <label className="nfield nfield--search">
                <Icon name="search" />
                <input type="search" value={q} onChange={(e) => update('q', e.target.value)} placeholder="Izlash" aria-label="Izlash" />
              </label>
              <label className="nfield nfield--select">
                <select className={type ? '' : 'is-empty'} value={type} onChange={(e) => update('tur', e.target.value)} aria-label="Yangilik turi">
                  <option value="">Yangilik turi</option>
                  {NEWS_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <Icon name="chevron" />
              </label>
              <div className="nfield nfield--date">
                <input type="date" value={from} min={MIN_DATE} max={to} onChange={(e) => update('dan', e.target.value)} aria-label="Boshlanish sanasi" />
                <span>–</span>
                <input type="date" value={to} min={from} max={MAX_DATE} onChange={(e) => update('gacha', e.target.value)} aria-label="Tugash sanasi" />
                <Icon name="calendar" />
              </div>
            </div>

            <div className="nresult">
              <span>Topildi: <b>{filtered.length}</b></span>
              {hasFilters && <button onClick={() => setParams({}, { replace: true })}>Filtrlarni tozalash <Icon name="close" size="sm" /></button>}
            </div>

            {visible.length ? (
              <div className="ngrid">
                {visible.map((n) => <NewsCard key={n.href} item={n} />)}
              </div>
            ) : (
              <div className="nempty">
                <Icon name="search" />
                <p>Hech narsa topilmadi. Filtrlarni o‘zgartirib ko‘ring.</p>
              </div>
            )}

            <Pagination page={current} pages={pages} onChange={(n) => update('sahifa', String(n))} />
          </div>

          {/* Yon panel */}
          <PageAside section="Axborot xizmati" activeHref={activeHref} showNews={false} />
        </div>
      </section>
    </>
  );
}
