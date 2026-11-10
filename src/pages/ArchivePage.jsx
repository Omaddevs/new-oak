import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { Pager } from '../components/DefenseList';
import PageBanner from '../components/PageBanner';
import useDocumentTitle from '../hooks/useDocumentTitle';
import NotFoundPage from './NotFoundPage';
import { localizeData, t } from '../i18n';

export const ARCHIVE_URL = '/hujjatlar-arxivi';
const TITLE = t('archive');

/** JSON so'rov: { status: 'loading' | 'ok' | 'missing' | 'error', data } */
function useJson(url) {
  const [state, setState] = useState({ status: 'loading', data: null });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ status: 'loading', data: s.data }));
    fetch(url, { signal: ctrl.signal })
      .then((r) => {
        if (r.status === 404) return setState({ status: 'missing', data: null });
        return r.ok ? r.json().then((data) => setState({ status: 'ok', data: localizeData(data) })) : Promise.reject(new Error(String(r.status)));
      })
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', data: null }); });
    return () => ctrl.abort();
  }, [url, retry]);
  return { ...state, retry: () => setRetry((n) => n + 1) };
}

function LoadError({ onRetry }) {
  return (
    <div className="nempty">
      <Icon name="alert" />
      <p>{t('archive.error')}</p>
      <span className="dlist__err"><button type="button" className="idoc__btn" onClick={onRetry}>{t('retry')}</button></span>
    </div>
  );
}

/** /hujjatlar-arxivi — eski saytdagi barcha hujjat bo'limlari */
function Catalog() {
  useDocumentTitle(TITLE);
  const { status, data, retry } = useJson('/api/materiallar');
  return (
    <>
      <PageBanner title={TITLE} crumbs={[{ title: TITLE }]} />
      <section className="npage">
        <div className="container container--narrow">
          {status === 'error' && <LoadError onRetry={retry} />}
          {data && (
            <ul className="arch-cat">
              {data.lists.map((l) => (
                <li key={l.list}>
                  <Link to={`${ARCHIVE_URL}/${l.list}`}>
                    <Icon name="file" />
                    <span>{l.title}</span>
                    <em>{l.count}</em>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}

/** /hujjatlar-arxivi/:list — bitta bo'lim: qidiruv va sahifalash URL'da */
function ListView({ list }) {
  const [params, setParams] = useSearchParams();
  const { pathname, search } = useLocation();
  const page = Math.max(1, Number(params.get('sahifa')) || 1);
  const applied = params.get('q') ?? '';
  const [query, setQuery] = useState(applied);
  const { status, data, retry } = useJson(`/api/materiallar?${new URLSearchParams({ list, page, ...(applied && { q: applied }) })}`);
  useDocumentTitle(status === 'missing' ? null : data?.title ?? TITLE);

  useEffect(() => { setQuery(applied); }, [applied]);
  useEffect(() => {
    if (query.trim() === applied) return undefined;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(params);
      next.delete('sahifa');
      if (query.trim()) next.set('q', query.trim()); else next.delete('q');
      setParams(next, { replace: true });
    }, 400);
    return () => clearTimeout(timer);
  }, [query, applied]); // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'missing') return <NotFoundPage />;

  const goto = (n) => {
    const next = new URLSearchParams(params);
    if (n > 1) next.set('sahifa', String(n)); else next.delete('sahifa');
    setParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PageBanner title={data?.title ?? TITLE} crumbs={[{ title: TITLE, href: ARCHIVE_URL }, { title: data?.title ?? '' }]} />
      <section className="npage">
        <div className="container container--narrow" aria-busy={status === 'loading'}>
          <label className="nfield nfield--search">
            <Icon name="search" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('archive.search')} aria-label={t('archive.search')} />
          </label>
          <div className="nresult" role="status"><span>{data ? t('archive.found', { n: <b>{data.total}</b> }) : t('loading')}</span></div>
          {status === 'error' && <LoadError onRetry={retry} />}
          {data && data.items.length === 0 && (
            <div className="nempty"><Icon name="search" /><p>{t('nothingFoundShort')}</p></div>
          )}
          {data && data.items.length > 0 && (
            <ul className="arch-list">
              {data.items.map((m) => (
                <li key={m.id}>
                  <Link to={`/material/${m.id}`} state={{ from: pathname + search }}>
                    <span>{m.title}</span>
                    {m.date && <small><Icon name="calendar" size="sm" />{m.date}</small>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {data && <Pager page={data.page} last={data.lastPage} onChange={goto} />}
        </div>
      </section>
    </>
  );
}

export default function ArchivePage() {
  const { list } = useParams();
  if (list === undefined) return <Catalog />;
  return /^\d{1,4}$/.test(list) ? <ListView list={list} /> : <NotFoundPage />;
}
