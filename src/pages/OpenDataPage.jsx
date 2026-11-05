import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import PageAside from '../components/PageAside';
import PageBanner from '../components/PageBanner';
import { Pager } from '../components/DefenseList';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getPage, pageHref } from '../data/pages';
import NotFoundPage from './NotFoundPage';

const PARENT = 'davlat-xizmatlari-reestri';

/** Reestr nomi manzil bo'yicha sahifa ma'lumotidan olinadi: { group, title } */
function findEntry(source) {
  for (const block of getPage(PARENT)?.blocks ?? []) {
    for (const item of block.items ?? []) {
      const link = item.links?.find((l) => l.href === source);
      if (link) return { group: item.title, title: link.action };
    }
  }
  return null;
}

/** /ochiq-malumotlar/:kind/:n — davlat xizmatlari reestri jadvali (oak.uz dan jonli, qidiruv va sahifalash serverda) */
export default function OpenDataPage() {
  const { kind, n } = useParams();
  const [params, setParams] = useSearchParams();
  const source = `https://oak.uz/open-data-${kind}/${n}`;
  const entry = findEntry(source);
  const parent = getPage(PARENT);

  const page = Math.max(1, Number(params.get('sahifa')) || 1);
  const applied = params.get('q') ?? '';
  const [query, setQuery] = useState(applied);
  const [state, setState] = useState({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useDocumentTitle(entry?.title ?? 'Davlat xizmatlari reestri');

  // Yozish tugagach qidiruv manzilga o'tadi (har bir harfga so'rov ketmasin)
  useEffect(() => {
    if (query === applied) return undefined;
    const timer = setTimeout(() => {
      const next = new URLSearchParams();
      if (query.trim()) next.set('q', query.trim());
      setParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(timer);
  }, [query, applied, setParams]);

  useEffect(() => {
    if (!entry) return undefined;
    const ctrl = new AbortController();
    setState((s) => ({ ...s, status: 'loading' }));
    const qs = new URLSearchParams({ sahifa: String(page), ...(applied ? { q: applied } : {}) });
    fetch(`/api/ochiq-malumotlar/${kind}/${n}?${qs}`, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw new Error(String(r.status));
        return r.json();
      })
      .then((data) => setState({ status: 'ok', data }))
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', data: null }); });
    return () => ctrl.abort();
    // entry har renderda yangi obyekt: manzil o'zgarishi yetarli
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, n, page, applied, attempt, Boolean(entry)]);

  if (!entry) return <NotFoundPage />;

  const { status, data } = state;
  const setPage = (next) => {
    const nextParams = new URLSearchParams(params);
    if (next > 1) nextParams.set('sahifa', String(next)); else nextParams.delete('sahifa');
    setParams(nextParams);
    document.querySelector('.odata')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <PageBanner title={parent.title} crumbs={[{ title: parent.section }, { title: parent.title, href: pageHref(PARENT) }]} />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className="ipage ipage--plain odata" aria-busy={status === 'loading'}>
            <header className="odata__head">
              <span className="odata__group">{entry.group}</span>
              <h1 className="ndetail__title">{entry.title}</h1>
            </header>

            <label className="nfield nfield--search dtable__search">
              <Icon name="search" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Reestrdan izlash" aria-label="Reestrdan izlash" />
            </label>

            {status === 'error' ? (
              <div className="nempty">
                <Icon name="alert" />
                <p>Reestrni yuklab bo‘lmadi. Birozdan so‘ng qayta urinib ko‘ring.</p>
                <span className="dlist__err">
                  <button type="button" className="idoc__btn" onClick={() => setAttempt((a) => a + 1)}>Qayta urinish</button>
                  <a href={source} target="_blank" rel="noopener noreferrer" className="idoc__btn idoc__btn--ghost">
                    <Icon name="external" size="sm" />oak.uz da ko‘rish
                  </a>
                </span>
              </div>
            ) : (
              <>
                <div className="nresult" role="status">
                  <span>
                    {data ? <>Topildi: <b>{data.total}</b> ta{data.lastPage > 1 && <> · sahifa <b>{data.page}</b> / {data.lastPage}</>}</> : 'Yuklanmoqda…'}
                  </span>
                  <span className="ifaq__actions">
                    <a href={source} target="_blank" rel="noopener noreferrer">Manba: oak.uz <Icon name="external" size="sm" /></a>
                  </span>
                </div>

                {!data && <div className="dcard dcard--skel" aria-hidden="true" />}
                {data?.rows.length > 0 && (
                  <div className="dtable__scroll">
                    <table className="dtable">
                      <thead>
                        <tr>{data.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
                      </thead>
                      <tbody>
                        {data.rows.map((r) => (
                          <tr key={r.join('|')}>{r.map((c, i) => <td key={i} data-label={data.columns[i]}>{c}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {data?.rows.length === 0 && (
                  <div className="nempty">
                    <Icon name="search" />
                    <p>Hech narsa topilmadi. Boshqa so‘z bilan izlab ko‘ring.</p>
                  </div>
                )}
                {data && <Pager page={data.page} last={data.lastPage} onChange={setPage} />}
              </>
            )}

            <footer className="delon__foot">
              <Link to={pageHref(PARENT)} className="delon__back">
                <Icon name="chevronR" size="sm" className="flip" /> {parent.title}
              </Link>
            </footer>
          </article>

          <PageAside section={parent.section} activeHref={pageHref(PARENT)} />
        </div>
      </section>
    </>
  );
}
