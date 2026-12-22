import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../Icon';
import Highlight from '../Highlight';
import { foldSearch, formatNumber, localizeText, t } from '../../i18n';
import { ROLES, STATS, councilUrl, decisionDate, initials, useJson } from './councilData';

const norm = (s) => foldSearch(s);
const sum = (arr) => arr.reduce((n, v) => n + (v ?? 0), 0);

/** Kengash tafsiloti: sarlavha, rahbariyat, ixtisosliklar, tarkib / ko'rsatkichlar / seminar */
export default function CouncilDetail({ council, loading, listError, retry, org, code, fields }) {
  const { data: d, error, retry: retryOne } = useJson(council && council.n > 0 ? councilUrl(council.id) : null);

  useEffect(() => {
    if (!org) return undefined;
    const prev = document.title;
    document.title = `${code} — ${org} | ${t('site.abbr')}`;
    return () => { document.title = prev; };
  }, [org, code]);

  if (listError) return <><Back /><ErrorBox retry={retry} /></>;
  if (loading) return <><Back /><Skeleton /></>;
  if (!council) {
    return (
      <>
        <Back />
        <div className="kd-state">
          <Icon name="search" />
          <p>{t('kd.notFound')}</p>
        </div>
      </>
    );
  }

  // Daraja sahifadagi shifrdan: hujjat bilan farq qilsa ham ro'yxat va tafsilot bir xil ko'rinadi
  const deg = code.startsWith('PhD') ? 'PhD' : code.startsWith('DSc') ? 'DSc' : council.d;
  return (
    <article className={`kd kd--${deg.toLowerCase()}`}>
      <Back />
      <Hero deg={deg} code={code} org={org} fields={fields} d={d} n={council.n} />

      {council.n === 0 && (
        <div className="kd-state">
          <Icon name="hourglass" />
          <p>{t('kd.empty')}</p>
        </div>
      )}
      {error && <ErrorBox retry={retryOne} />}
      {council.n > 0 && !d && !error && <Skeleton compact />}
      {d && <Body d={d} council={council} />}
    </article>
  );
}

function Back() {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  return (
    <Link
      className="kd-back"
      to={{ pathname, search: '' }}
      onClick={(e) => {
        // Ro'yxatdan kelgan bo'lsa — tarixda orqaga (brauzer "orqaga" tugmasi bilan bir xil)
        if (state?.fromList && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
          e.preventDefault();
          navigate(-1);
        }
      }}
    >
      <Icon name="arrowL" size="sm" /> {t('kd.back')}
    </Link>
  );
}

function useCopy() {
  const [done, setDone] = useState('');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = (key, text) => {
    navigator.clipboard?.writeText(text).then(() => {
      setDone(key);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(''), 1800);
    }, () => {});
  };
  return [done, copy];
}

function Hero({ deg, code, org, fields, d, n }) {
  const [done, copy] = useCopy();
  const st = d?.m.filter((a) => a.st) ?? [];
  const stats = [
    [d ? d.m.length : n, 'kd.stat.members', 'users'],
    d?.sp.length > 0 && [d.sp.length, 'kd.stat.specs', 'book'],
    st.length > 0 && [sum(st.map((a) => a.st[4])), 'kd.stat.pubs', 'file'],
    st.length > 0 && [sum(st.map((a) => a.st[7])), 'kd.stat.q', 'award'],
    st.length > 0 && [Math.max(...st.map((a) => a.st[3] ?? 0)), 'kd.stat.h', 'chart'],
  ].filter((s) => s && s[0] > 0);

  return (
    <header className="kd-hero">
      <div className="kd-hero__glow" aria-hidden="true" />
      <div className="kd-hero__top">
        <span className="kd-hero__deg">
          <Icon name={deg === 'DSc' ? 'award' : 'cap'} size="sm" />
          {t(`kd.${deg}`)}
        </span>
        <div className="kd-hero__actions">
          <button type="button" className="kd-hero__btn" onClick={() => copy('link', window.location.href)}>
            <Icon name={done === 'link' ? 'check' : 'link'} size="sm" />
            <span>{done === 'link' ? t('kd.copied') : t('kd.copyLink')}</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        className="kd-code"
        onClick={() => copy('code', code)}
        title={t('kd.copyCode')}
        aria-label={`${t('kd.copyCode')}: ${code}`}
      >
        <b>{deg}</b>
        <code>{code.slice(deg.length + 1)}</code>
        <span className="kd-code__ic"><Icon name={done === 'code' ? 'check' : 'copy'} size="sm" /></span>
        <span className={`kd-code__tip${done === 'code' ? ' is-on' : ''}`} aria-live="polite">{done === 'code' ? t('kd.copied') : ''}</span>
      </button>

      <h2 className="kd-hero__org">{org}</h2>
      {fields.length > 0 && (
        <ul className="kd-hero__fields">
          {fields.map((f) => <li key={f}>{f}</li>)}
        </ul>
      )}

      {stats.length > 0 && (
        <ul className="kd-hero__stats">
          {stats.map(([v, k, ic]) => (
            <li key={k}>
              <span className="kd-hero__stat-ic"><Icon name={ic} size="sm" /></span>
              <b>{formatNumber(v)}</b>
              <span>{t(k)}</span>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

function Body({ d, council }) {
  const leaders = ROLES.flatMap((r) => d.m.filter((a) => a.r === r));
  const hasStats = d.m.some((a) => a.st);
  const tabs = [
    ['members', t('kd.tab.members'), d.m.length, 'users'],
    hasStats && ['stats', t('kd.tab.stats'), null, 'chart'],
    ...(d.sem ?? []).map((s, i) => [
      `sem${i}`,
      t('kd.tab.seminar') + (d.sem.length > 1 ? ` · ${s.sp.join(', ') || i + 1}` : ''),
      s.m.length,
      'forum',
    ]),
  ].filter(Boolean);
  const [tab, setTab] = useState('members');
  const [query, setQuery] = useState('');
  const sem = tab.startsWith('sem') ? d.sem?.[Number(tab.slice(3))] : null;
  const people = sem ? sem.m : d.m;

  const q = norm(query.trim());
  const shown = useMemo(() => {
    const list = people.map((a, i) => ({ ...a, i }));
    if (!q) return list;
    return list.filter((a) => norm(`${a.n} ${a.p ?? ''} ${a.s.join(' ')}`).includes(q));
  }, [people, q]);

  const onTabKey = (e) => {
    const i = tabs.findIndex(([v]) => v === tab);
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length][0];
    setTab(next);
    e.currentTarget.querySelector(`[data-tab="${next}"]`)?.focus();
  };

  const date = decisionDate(council.c);

  return (
    <>
      {leaders.length > 0 && (
        <section className="kd-section">
          <h3 className="kd-title"><Icon name="userCheck" size="sm" />{t('kd.leaders')}</h3>
          <ul className="kd-leaders">
            {leaders.map((a) => (
              <li key={`${a.r}-${a.n}`} className={`kd-leader kd-leader--${a.r}`}>
                <span className="kd-avatar" aria-hidden="true">{initials(a.n)}</span>
                <div className="kd-leader__body">
                  <span className="kd-role">{t(`kd.role.${a.r}`)}</span>
                  <b className="kd-leader__name">{localizeText(a.n)}</b>
                  {a.p && <p className="kd-leader__work">{localizeText(a.p)}</p>}
                  {a.s.length > 0 && <span className="kd-leader__spec">{a.s.map((s) => <code key={s}>{s}</code>)}</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.sp.length > 0 && (
        <section className="kd-section">
          <h3 className="kd-title"><Icon name="book" size="sm" />{t('kd.specs')}</h3>
          <ul className="kd-specs">
            {d.sp.map((s) => (
              <li key={s.code + s.name}>
                <code>{s.code}</code>
                <span>{localizeText(s.name)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.once?.length > 0 && (
        <details className="kd-once">
          <summary>
            <Icon name="stamp" size="sm" />
            <span>{t('kd.once')}</span>
            <Icon name="chevron" size="sm" className="kd-once__chev" />
          </summary>
          {d.once.map((s, i) => <p key={i}>{localizeText(s)}</p>)}
        </details>
      )}

      <div className="kd-panel">
        <div className="kd-tabs" role="tablist" aria-label={t('kd.tabs')} onKeyDown={onTabKey}>
          {tabs.map(([v, label, n, ic]) => (
            <button
              key={v}
              type="button"
              role="tab"
              data-tab={v}
              id={`kd-tab-${v}`}
              aria-selected={tab === v}
              aria-controls="kd-tabpanel"
              tabIndex={tab === v ? 0 : -1}
              className={`kd-tab${tab === v ? ' is-active' : ''}`}
              onClick={() => setTab(v)}
            >
              <Icon name={ic} size="sm" />
              <span>{label}</span>
              {n != null && <em>{n}</em>}
            </button>
          ))}
        </div>

        <div className="kd-tools">
          <label className="nfield nfield--search kd-search">
            <Icon name="search" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('kd.filter')}
              aria-label={t('kd.filter')}
            />
          </label>
          <span className="kd-count" role="status">{t('kd.shown', { n: shown.length })}</span>
        </div>

        <div id="kd-tabpanel" role="tabpanel" aria-labelledby={`kd-tab-${tab}`} className="kd-tabpanel" key={tab}>
          {shown.length === 0 ? (
            <div className="kd-state kd-state--flat">
              <Icon name="search" />
              <p>{t('kd.noMatch')}</p>
            </div>
          ) : tab === 'stats' ? (
            <StatsTable people={shown} q={q} />
          ) : (
            <Members people={shown} q={q} />
          )}
        </div>

        {tab === 'stats' && <p className="kd-note"><Icon name="alert" size="sm" />{t('kd.statsNote')}</p>}
      </div>

      {d.q && date && (
        <p className="kd-basis">
          <Icon name="gavel" size="sm" />
          {t('kd.basis', { d: date, q: d.q })}
        </p>
      )}
    </>
  );
}

function Role({ r }) {
  return r ? <span className={`kd-role kd-role--${r}`}>{t(`kd.role.${r}`)}</span> : null;
}

function Members({ people, q }) {
  return (
    <table className="kd-table kd-members">
      <thead>
        <tr>
          <th scope="col">{t('kd.col.n')}</th>
          <th scope="col">{t('kd.col.name')}</th>
          <th scope="col">{t('kd.col.spec')}</th>
          <th scope="col">{t('kd.col.work')}</th>
        </tr>
      </thead>
      <tbody>
        {people.map((a) => (
          <tr key={a.i} className={a.r ? `is-${a.r}` : undefined}>
            <td className="kd-members__n">{a.i + 1}</td>
            <th scope="row" className="kd-members__name">
              <div className="kd-person">
                <span className="kd-avatar kd-avatar--sm" aria-hidden="true">{initials(a.n)}</span>
                <span>
                  <b><Highlight text={localizeText(a.n)} q={q} /></b>
                  <Role r={a.r} />
                </span>
              </div>
            </th>
            <td className="kd-members__spec">
              {a.s.map((s) => <code key={s}><Highlight text={s} q={q} /></code>)}
            </td>
            <td className="kd-members__work"><Highlight text={localizeText(a.p ?? '')} q={q} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function StatsTable({ people, q }) {
  const cols = STATS.filter(([, j]) => people.some((a) => a.st?.[j] != null));
  const [sort, setSort] = useState(null); // [kalit, yo'nalish]
  const max = Object.fromEntries(cols.map(([k, j]) => [k, Math.max(1, ...people.map((a) => a.st?.[j] ?? 0))]));
  const rows = useMemo(() => {
    if (!sort) return people;
    const j = STATS.find(([k]) => k === sort[0])[1];
    return [...people].sort((a, b) => ((b.st?.[j] ?? -1) - (a.st?.[j] ?? -1)) * sort[1]);
  }, [people, sort]);
  const toggle = (k) => setSort((s) => (s?.[0] !== k ? [k, 1] : s[1] === 1 ? [k, -1] : null));

  return (
    <div className="kd-scroll" tabIndex={0} role="region" aria-label={t('kd.tab.stats')}>
      <table className="kd-table kd-stats">
        <thead>
          <tr>
            <th scope="col">{t('kd.col.member')}</th>
            {cols.map(([k]) => {
              const on = sort?.[0] === k;
              return (
                <th key={k} scope="col" aria-sort={on ? (sort[1] === 1 ? 'descending' : 'ascending') : 'none'}>
                  <button type="button" className={`kd-sort${on ? ' is-on' : ''}`} onClick={() => toggle(k)} title={t('kd.sort')}>
                    <span>{t(`kd.st.${k}`)}</span>
                    <Icon name={on && sort[1] === -1 ? 'arrowUp' : 'chevron'} size="sm" />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.i}>
              <th scope="row">
                <b><Highlight text={localizeText(a.n)} q={q} /></b>
                <Role r={a.r} />
              </th>
              {cols.map(([k, j]) => {
                const v = a.st?.[j];
                const top = v != null && v > 0 && v === max[k];
                return (
                  <td key={k} className={top ? 'is-top' : undefined}>
                    {v == null ? <span className="kd-dash">–</span> : (
                      <>
                        <span className="kd-bar" style={{ '--w': `${Math.round((v / max[k]) * 100)}%` }} aria-hidden="true" />
                        <span className="kd-val">{formatNumber(v)}</span>
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ErrorBox({ retry }) {
  return (
    <div className="kd-state" role="alert">
      <Icon name="alert" />
      <p>{t('councils.loadError')}</p>
      <button type="button" className="kd-retry" onClick={retry}>
        <Icon name="reset" size="sm" /> {t('retry')}
      </button>
    </div>
  );
}

function Skeleton({ compact }) {
  return (
    <div className="kd-skel" role="status" aria-label={t('loading')}>
      {!compact && <div className="kd-skel__hero" />}
      <div className="kd-skel__row"><span /><span /><span /></div>
      <div className="kd-skel__block" />
    </div>
  );
}
