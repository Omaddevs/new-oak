import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import PageAside from '../components/PageAside';
import LangNotice from '../components/LangNotice';
import { kindOf } from '../components/DefenseList';
import NotFoundPage from './NotFoundPage';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { localHref } from '../lib/oakLinks';
import { useTrackView } from '../lib/trackView';
import { formatCount, formatNumber, localizeData, localizeText, t } from '../i18n';

// Menyudagi nomlar bilan bir xil tarjima bo'lishi uchun kontent lug'ati orqali
const SECTION = localizeText('Himoya e’lonlari');
const LISTS = {
  8: { title: localizeText('Himoya haqidagi e’lonlar'), href: '/himoya-elonlari' },
  31: { title: localizeText('Himoya haqidagi e’lonlar (Mustaqil ilmiy kengaş böyiça)'), href: '/himoya-elonlari-mustaqil-ilmiy-kengash' },
};
/** II–IV bo'limlar: maqsad, ilmiy yangilik, joriy qilish */
const SECTION_ICONS = ['chart', 'flask', 'gear'];

function Heading({ icon, children }) {
  return (
    <h2 className="ipage__h2">
      <span className="ipage__h2-ic"><Icon name={icon} /></span>
      {children}
    </h2>
  );
}

function Article({ item }) {
  const topic = item.fields.find((f) => kindOf(f).key === 'topic');
  const rest = item.fields.filter((f) => f !== topic);

  return (
    <>
      <header className="dcard__head">
        <span className="dcard__meta">
          {item.degree && <span className={`dcard__deg dcard__deg--${item.degree.toLowerCase()}`}>{item.degree}</span>}
          {item.date && <span className="dcard__date"><Icon name="calendar" size="sm" />{item.date}</span>}
          {item.views != null && (
            <span className="dcard__views" title={t('news.views', { n: formatNumber(item.views) })}>
              <Icon name="eye" size="sm" /><span className="a11y-sr">{t('news.views', { n: '' })}</span>{formatCount(item.views)}
            </span>
          )}
        </span>
        <h2 className="delon__name">{item.person || item.title}</h2>
        {item.person && <p className="dcard__title">{item.title}</p>}
      </header>

      {topic && (
        <p className="dcard__topic delon__topic">
          <Icon name="book" />
          <span>{topic.value}</span>
        </p>
      )}

      {rest.length > 0 && (
        <section className="ipage__block">
          <Heading icon="list">{item.generalTitle}</Heading>
          <dl className="dcard__fields">
            {rest.map((f) => (
              <div key={`${f.label}${f.value.slice(0, 24)}`} className="dcard__field">
                <dt><Icon name={kindOf(f).icon} size="sm" />{f.label || t('note')}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {item.sections.map((s, i) => (
        <section key={s.title || i} className="ipage__block">
          {s.title && <Heading icon={SECTION_ICONS[i] ?? 'file'}>{s.title}</Heading>}
          <div className="ipage__text">
            {s.paragraphs.map((p, n) => <p key={n}>{p}</p>)}
          </div>
        </section>
      ))}

      {item.attachments?.length > 0 && (
        <section className="ipage__block">
          <Heading icon="file">{t('defense.attachments')}</Heading>
          <div className="ipage__text">
            {item.attachments.map((a) => (a.kind === 'image'
              ? <p key={a.url}><img src={localHref(a.url)} alt="" loading="lazy" /></p>
              : <p key={a.url}><a href={localHref(a.url)} target="_blank" rel="noopener noreferrer">{a.label}</a></p>))}
          </div>
        </section>
      )}
    </>
  );
}

/** /himoya-elonlari/:id — bitta himoya e'loni (/api/elonlar/:id) */
export default function DefensePage() {
  const { id } = useParams();
  const { state: nav } = useLocation();
  const [state, setState] = useState({ status: 'loading', id, item: null });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: 'loading', id, item: null });
    fetch(`/api/elonlar/${encodeURIComponent(id)}`, { signal: ctrl.signal })
      .then((r) => {
        if (r.status === 404) return { status: 'missing', id, item: null };
        if (!r.ok) throw new Error(String(r.status));
        return r.json().then((item) => ({ status: 'ok', id, item: localizeData(item) }));
      })
      .then(setState)
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', id, item: null }); });
    return () => ctrl.abort();
  }, [id, retry]);

  const { status, item } = state;
  const missing = status === 'missing' || !/^\d{1,7}$/.test(id);
  useDocumentTitle(missing ? null : item?.title || t('defense.title'));
  // Ko'rish yozilgach son yangilanadi: javob keshdan kelgan bo'lsa ham shu ko'rish hisobga kiradi
  useTrackView('himoya', id, status === 'ok', ({ views }) => {
    if (typeof views === 'number') setState((s) => (s.id === id && s.item ? { ...s, item: { ...s.item, views: Math.max(views, s.item.views ?? 0) } } : s));
  });
  if (missing) return <NotFoundPage />;

  const list = LISTS[item?.list] ?? LISTS[8];
  // Ro'yxatdan kelgan bo'lsa — o'sha sahifasiga qaytadi (?sahifa=N)
  const backHref = nav?.from ?? list.href;

  return (
    <>
      <PageBanner
        title={t('defense.title')}
        crumbs={[{ title: SECTION }, { title: list.title, href: backHref }, ...(item?.person ? [{ title: item.person }] : [])]}
      />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className="ipage delon" aria-busy={status === 'loading'}>
            {status === 'loading' && <div className="dcard dcard--skel" aria-hidden="true" />}

            {status === 'error' && (
              <div className="nempty">
                <Icon name="alert" />
                <p>{t('defense.itemError')}</p>
                <span className="dlist__err">
                  <button type="button" className="idoc__btn" onClick={() => setRetry((n) => n + 1)}>{t('retry')}</button>
                </span>
              </div>
            )}

            {status === 'ok' && <><LangNotice /><Article item={item} /></>}

            <footer className="delon__foot">
              <Link to={backHref} className="delon__back">
                <Icon name="chevronR" size="sm" className="flip" /> {t('defense.all')}
              </Link>
            </footer>
          </article>

          <PageAside section={SECTION} activeHref={list.href} />
        </div>
      </section>
    </>
  );
}
