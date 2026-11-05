import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import Lightbox from '../components/Lightbox';
import PageAside from '../components/PageAside';
import PageBanner from '../components/PageBanner';
import RichText from '../components/RichText';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { PAGES, pageHref } from '../data/pages';
import { ShareButton, formatDate } from './NewsDetailPage';
import NotFoundPage from './NotFoundPage';

/** Material qaysi ro'yxat sahifasiga tegishli: press bloki shu list raqamini ko'rsatgan sahifa */
function pageOfList(list) {
  const slug = Object.keys(PAGES).find((k) => PAGES[k].blocks?.some((b) => b.type === 'press' && b.list === list));
  return slug
    ? { section: PAGES[slug].section, title: PAGES[slug].title, href: pageHref(slug) }
    : { section: 'Axborot xizmati', title: 'Matbuot', href: '/matbuot' };
}

const Lines = ({ text }) => {
  const lines = String(text).split('\n');
  return lines.length === 1 ? <RichText text={text} /> : lines.map((l, i) => <p key={i}><RichText text={l} /></p>);
};

function Images({ items, title }) {
  const [open, setOpen] = useState(null);
  const srcs = items.map((i) => i.src);
  const move = useCallback((d) => setOpen((i) => (i + d + srcs.length) % srcs.length), [srcs.length]);
  const close = useCallback(() => setOpen(null), []);
  return (
    <div className={`mdoc__images mdoc__images--n${Math.min(items.length, 3)}`}>
      {items.map((img, i) => (
        <button type="button" key={img.src} className="mdoc__image" onClick={() => setOpen(i)} aria-label={`${i + 1}-rasmni kattalashtirish`}>
          <img src={img.src} alt={img.alt || `${title} — ${i + 1}`} loading="lazy" />
        </button>
      ))}
      {open !== null && <Lightbox images={srcs} index={open} onClose={close} onMove={move} />}
    </div>
  );
}

function Table({ block }) {
  const [first, ...rest] = block.rows;
  const body = block.head ? rest : block.rows;
  const cells = (row, Tag) => row.map((c, i) => (
    <Tag key={i} colSpan={c.colspan} rowSpan={c.rowspan}><Lines text={c.text} /></Tag>
  ));
  return (
    <div className="dtable__scroll mdoc__table">
      <table className="dtable">
        {block.head && <thead><tr>{cells(first, 'th')}</tr></thead>}
        <tbody>{body.map((r, i) => <tr key={i}>{cells(r, 'td')}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Block({ block, title }) {
  const cls = block.align ? ` mdoc--${block.align}` : '';
  switch (block.type) {
    case 'heading': return <h2 className={`mdoc__h${cls}`}>{block.text}</h2>;
    case 'p': return <p className={`mdoc__p${cls}`}><RichText text={block.text} /></p>;
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return <Tag className="mdoc__list">{block.items.map((t, i) => <li key={i}><RichText text={t} /></li>)}</Tag>;
    }
    case 'images': return <Images items={block.items} title={title} />;
    case 'table': return <Table block={block} />;
    case 'embed':
      return (
        <iframe className="mdoc__embed" src={block.src} title={title} height={block.height} loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" />
      );
    default: return null;
  }
}

/** /material/:id — matbuot, hisobot, tadbir va boshqa materiallar: oak.uz dan jonli (/api/materiallar/:id) */
export default function MaterialPage() {
  const { id } = useParams();
  const { state: nav } = useLocation();
  const [state, setState] = useState({ status: 'loading', item: null });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: 'loading', item: null });
    fetch(`/api/materiallar/${encodeURIComponent(id)}`, { signal: ctrl.signal })
      .then((r) => {
        if (r.status === 404) return { status: 'missing', item: null };
        if (!r.ok) throw new Error(String(r.status));
        return r.json().then((item) => ({ status: 'ok', item }));
      })
      .then(setState)
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', item: null }); });
    return () => ctrl.abort();
  }, [id, retry]);

  const { status, item } = state;
  const missing = status === 'missing' || !/^\d{1,7}$/.test(id);
  useDocumentTitle(missing ? null : item?.title || 'Material');
  if (missing) return <NotFoundPage />;

  const parent = pageOfList(item?.list);
  // Ro'yxatdan kelgan bo'lsa — o'sha sahifasiga qaytadi (?sahifa=N)
  const backHref = nav?.from ?? parent.href;
  const source = `https://oak.uz/pages/${id}`;

  return (
    <>
      <PageBanner title={parent.title} crumbs={[{ title: parent.section }, { title: parent.title, href: backHref }]} />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className="ndetail" aria-busy={status === 'loading'}>
            {status === 'loading' && <div className="dcard dcard--skel" aria-hidden="true" />}

            {status === 'error' && (
              <div className="nempty">
                <Icon name="alert" />
                <p>Materialni yuklab bo‘lmadi. Internet aloqasini tekshiring yoki birozdan so‘ng qayta urinib ko‘ring.</p>
                <span className="dlist__err">
                  <button type="button" className="idoc__btn" onClick={() => setRetry((n) => n + 1)}>Qayta urinish</button>
                  <a href={source} target="_blank" rel="noopener noreferrer" className="idoc__btn idoc__btn--ghost">
                    <Icon name="external" size="sm" />oak.uz da ko‘rish
                  </a>
                </span>
              </div>
            )}

            {status === 'ok' && (
              <>
                <div className="ndetail__bar">
                  <div className="ndetail__meta">
                    {item.date && <span><Icon name="calendar" />{formatDate(item.date)}</span>}
                  </div>
                  <ShareButton title={item.title} />
                </div>
                <h1 className="ndetail__title">{item.title}</h1>
                {item.blocks.length > 0 ? (
                  <div className="mdoc">
                    {item.blocks.map((b, i) => <Block key={i} block={b} title={item.title} />)}
                  </div>
                ) : (
                  <p className="mdoc__p">Bu material matni oak.uz saytida joylashtirilmagan.</p>
                )}
              </>
            )}

            <footer className="delon__foot">
              <Link to={backHref} className="delon__back">
                <Icon name="chevronR" size="sm" className="flip" /> {parent.title}
              </Link>
              {status === 'ok' && (
                <a href={source} target="_blank" rel="noopener noreferrer" className="delon__source">
                  Manba: oak.uz <Icon name="external" size="sm" />
                </a>
              )}
            </footer>
          </article>

          <PageAside section={parent.section} activeHref={parent.href} />
        </div>
      </section>
    </>
  );
}
