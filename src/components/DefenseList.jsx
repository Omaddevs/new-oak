import { useEffect, useId, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Icon from './Icon';
import { formatCount, formatNumber, localizeData, t } from '../i18n';
import { latinToCyrillic } from '../i18n/translit';

/** Maydon nomiga qarab qisqa sarlavha va ikonka (oak.uz da nomlar e'londan e'longa biroz farq qiladi) */
const KINDS = [
  { re: /мавзуси,|ихтисослик шифри/i, key: 'topic' },
  { re: /рўйхатга|ро‘йхатга|роъйхатга|рақам$/i, key: 'reg', icon: 'clipboard', label: 'Рўйхатга олинган рақам' },
  { re: /раҳбар|маслаҳатчи|маслахатчи/i, key: 'sup', icon: 'users' },
  { re: /бажарилган/i, key: 'org', icon: 'building' },
  { re: /^ИК|илмий кенгаш/i, key: 'council', icon: 'shield', label: 'Илмий кенгаш' },
  { re: /оппонент/i, key: 'opp', icon: 'users' },
  { re: /етакчи/i, key: 'lead', icon: 'building', label: 'Етакчи ташкилот' },
  { re: /йўналиши/i, key: 'dir', icon: 'chart', label: 'Диссертация йўналиши' },
];
/** Maydon turi asl (bazadagi kirill) nomidan aniqlanadi: sayt tili qaysi bo'lishidan qat'i nazar */
export const kindOf = (field) => {
  const label = typeof field === 'string' ? field : (field?._label ?? field?.label ?? '');
  const cyr = latinToCyrillic(label);
  return KINDS.find((k) => k.re.test(label) || k.re.test(cyr)) ?? { key: 'other', icon: 'file' };
};

/** Sahifa raqamlari: 1 … 4 5 6 … 105 */
function pageList(page, last) {
  const set = new Set([1, last, page - 1, page, page + 1].filter((n) => n >= 1 && n <= last));
  const nums = [...set].sort((a, b) => a - b);
  const out = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push(`gap${n}`);
    out.push(n);
  });
  return out;
}

export function Pager({ page, last, onChange }) {
  const [jump, setJump] = useState('');
  if (last <= 1) return null;
  const go = (e) => {
    e.preventDefault();
    const n = Number(jump);
    if (n >= 1 && n <= last) onChange(n);
    setJump('');
  };
  return (
    <div className="dpager">
      <nav className="pager" aria-label={t('pager.label')}>
        <button type="button" className="pager__btn" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label={t('prev')}>
          <Icon name="chevronR" className="flip" />
        </button>
        {pageList(page, last).map((n) => (typeof n === 'string' ? (
          <span key={n} className="dpager__gap" aria-hidden="true">…</span>
        ) : (
          <button
            key={n}
            type="button"
            className={`pager__btn${n === page ? ' is-active' : ''}`}
            onClick={() => onChange(n)}
            aria-current={n === page ? 'page' : undefined}
          >
            {n}
          </button>
        )))}
        <button type="button" className="pager__btn" disabled={page === last} onClick={() => onChange(page + 1)} aria-label={t('next')}>
          <Icon name="chevronR" />
        </button>
      </nav>
      <form className="dpager__jump" onSubmit={go}>
        <label>
          {t('pager.jump')}
          <input type="number" min="1" max={last} value={jump} onChange={(e) => setJump(e.target.value)} placeholder={`1–${last}`} />
        </label>
        <button type="submit" aria-label={t('pager.go')}><Icon name="chevronR" size="sm" /></button>
      </form>
    </div>
  );
}

function DefenseCard({ item }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const { pathname, search } = useLocation();
  const topic = item.fields.find((f) => kindOf(f).key === 'topic');
  const rest = item.fields.filter((f) => f !== topic);
  const sup = rest.find((f) => kindOf(f).key === 'sup');
  const org = rest.find((f) => kindOf(f).key === 'org');

  return (
    <article className={`dcard${open ? ' is-open' : ''}`}>
      <header className="dcard__head">
        <span className="dcard__meta">
          {item.degree && <span className={`dcard__deg dcard__deg--${item.degree.toLowerCase()}`}>{item.degree}</span>}
          <span className="dcard__date"><Icon name="calendar" size="sm" />{item.date}</span>
          {item.views != null && (
            <span className="dcard__views" title={t('news.views', { n: formatNumber(item.views) })}>
              <Icon name="eye" size="sm" /><span className="a11y-sr">{t('news.views', { n: '' })}</span>{formatCount(item.views)}
            </span>
          )}
        </span>
        <h3 className="dcard__name">{item.person || item.title}</h3>
        {item.person && <p className="dcard__title">{item.title}</p>}
      </header>

      {topic && (
        <p className="dcard__topic">
          <Icon name="book" />
          <span>{topic.value}</span>
        </p>
      )}

      {!open && (sup || org) && (
        <ul className="dcard__brief">
          {sup && <li><Icon name="users" size="sm" /><span><b>{sup.label}:</b> {sup.value}</span></li>}
          {org && <li><Icon name="building" size="sm" /><span><b>{org.label}:</b> {org.value}</span></li>}
        </ul>
      )}

      <dl id={bodyId} className="dcard__fields" hidden={!open}>
        {rest.map((f) => {
          const k = kindOf(f);
          return (
            <div key={`${f.label}${f.value.slice(0, 24)}`} className="dcard__field">
              <dt><Icon name={k.icon} size="sm" />{f.label || t('note')}</dt>
              <dd>{f.value}</dd>
            </div>
          );
        })}
      </dl>

      <footer className="dcard__foot">
        {rest.length > 0 && (
          <button type="button" className="dcard__toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((v) => !v)}>
            {open ? t('defense.collapse') : t('defense.expand')} <Icon name="chevron" size="sm" />
          </button>
        )}
        <Link to={`/himoya-elonlari/${item.id}`} state={{ from: pathname + search }} className="idoc__btn idoc__btn--ghost">
          {t('defense.read')} <Icon name="chevronR" size="sm" />
        </Link>
      </footer>
    </article>
  );
}

/** Himoya e'lonlari (/api/elonlar). Qidiruv butun arxivda, holat URL'da: ?q=&daraja=&sahifa= */
export default function DefenseList({ block }) {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('sahifa')) || 1);
  const applied = params.get('q') ?? '';
  const degree = ['PhD', 'DSc'].includes(params.get('daraja')) ? params.get('daraja') : '';
  const [state, setState] = useState({ status: 'loading', data: null });
  const [query, setQuery] = useState(applied);
  const [retry, setRetry] = useState(0);

  // Orqaga tugmasi bosilganda maydon URL bilan bir xil bo'lsin
  useEffect(() => { setQuery(applied); }, [applied]);

  /** Yangi qidiruv yoki filtr birinchi sahifadan boshlanadi */
  const update = (changes, options) => {
    const next = new URLSearchParams(params);
    next.delete('sahifa');
    Object.entries(changes).forEach(([k, v]) => { if (v) next.set(k, v); else next.delete(k); });
    setParams(next, options);
  };

  // Yozish tugagach qidiradi: har bir harfga so'rov ketmasin
  useEffect(() => {
    if (query.trim() === applied) return undefined;
    const timer = setTimeout(() => update({ q: query.trim() }, { replace: true }), 400);
    return () => clearTimeout(timer);
  }, [query, applied]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ status: 'loading', data: s.data }));
    const qs = new URLSearchParams({ list: block.list, page });
    if (applied) qs.set('q', applied);
    if (degree) qs.set('degree', degree);
    fetch(`/api/elonlar?${qs}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => setState({ status: 'ok', data: localizeData(data) }))
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', data: null }); });
    return () => ctrl.abort();
  }, [block.list, page, applied, degree, retry]);

  const goto = (n) => {
    const next = new URLSearchParams(params);
    if (n > 1) next.set('sahifa', String(n)); else next.delete('sahifa');
    setParams(next);
    document.querySelector('.dlist')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const shown = state.data?.items ?? [];
  const last = state.data?.lastPage ?? page;
  const current = state.data?.page ?? page;
  const counts = state.data?.counts ?? { all: 0, PhD: 0, DSc: 0 };

  return (
    <section className="dlist" aria-label={block.title} aria-busy={state.status === 'loading'}>
      <div className="ifaq__tools">
        <label className="nfield nfield--search">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('defense.search')}
            aria-label={t('defense.searchAria')}
          />
        </label>
        <div className="ifaq__chips" role="group" aria-label={t('degree.label')}>
          <button type="button" className={`ifaq__chip${degree ? '' : ' is-active'}`} aria-pressed={!degree} onClick={() => update({ daraja: '' })}>
            {t('all')} <em>{counts.all}</em>
          </button>
          {['PhD', 'DSc'].map((d) => (
            <button
              key={d}
              type="button"
              className={`ifaq__chip${degree === d ? ' is-active' : ''}`}
              aria-pressed={degree === d}
              onClick={() => update({ daraja: degree === d ? '' : d })}
            >
              <Icon name={d === 'DSc' ? 'award' : 'cap'} size="sm" />{d === 'DSc' ? t('degree.dsc') : t('degree.phd')} <em>{counts[d]}</em>
            </button>
          ))}
        </div>
      </div>

      <div className="nresult" role="status">
        <span>
          {state.data
            ? <>{t('defense.found', { n: <b>{state.data.total}</b> })} · {t('pageOf', { p: <b>{current}</b>, last })}</>
            : t('loading')}
        </span>
      </div>

      {state.status === 'error' && (
        <div className="nempty">
          <Icon name="alert" />
          <p>{t('defense.error')}</p>
          <span className="dlist__err">
            <button type="button" className="idoc__btn" onClick={() => setRetry((n) => n + 1)}>{t('retry')}</button>
          </span>
        </div>
      )}

      {state.status === 'loading' && !state.data && (
        <div className="dlist__items" aria-hidden="true">
          {[0, 1, 2].map((i) => <div key={i} className="dcard dcard--skel" />)}
        </div>
      )}

      {state.data && state.status !== 'error' && (shown.length > 0 ? (
        <div className={`dlist__items${state.status === 'loading' ? ' is-loading' : ''}`}>
          {shown.map((it) => <DefenseCard key={it.id} item={it} />)}
        </div>
      ) : (
        <div className="nempty">
          <Icon name="search" />
          <p>{t('defense.empty')}</p>
        </div>
      ))}

      {state.data && <Pager page={current} last={last} onChange={goto} />}
    </section>
  );
}
