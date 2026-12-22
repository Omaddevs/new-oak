import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Icon from './Icon';
import Highlight from './Highlight';
import CouncilDetail from './councils/CouncilDetail';
import { LIST_URL, MEMBERS_URL, directionOf, fanName, linkCouncils, useJson } from './councils/councilData';
import { foldSearch, localizeText, t } from '../i18n';
import '../styles/councils.css';

/** Qidiruv uchun: kirill/lotin, eski/yangi alifbo, apostroflar — bir xil ko'rinishda */
const norm = (s) => foldSearch(s);

const degreeOf = (code) => (code.startsWith('PhD') ? 'PhD' : 'DSc');

/** Kengashning fan tarmoqlari: item.fields → block.field (bitta tarmoqli sahifalar) */
const fieldsOf = (it, block) => it.fields ?? (block.field ? [block.field] : []);

/** Bir nechta kodlarning fan tarmoqlari birlashmasi (tartib saqlanadi) */
const unionFields = (codes) => [...new Set(codes.flatMap((c) => c.fields))];

// Ro'yxatga qaytganda sahifa o'sha joyda ochilsin
let listScroll = null;

/**
 * Ilmiy kengashlar ro'yxati: muassasa bo'yicha guruhlangan kengash shifrlari,
 * qidiruv (muassasa, shifr, ixtisoslik, a'zo familiyasi), DSc/PhD filtri va fan tarmog'i filtri.
 * Tafsiloti bor shifr bosilsa (?kengash=<id>) kengash tarkibi, ko'rsatkichlari va seminari ochiladi.
 * block: { icon, title, field?, fields?: [nom], items: [{ org, code, fields?: [nom] }] }
 */
export default function Councils({ block }) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const openId = params.get('kengash');
  const rootRef = useRef(null);
  const { data: list, error: listError, retry } = useJson(LIST_URL);
  const direction = directionOf(pathname);

  const { items, link } = useMemo(() => {
    const { link: l, extra } = linkCouncils(block.items, list, direction);
    const more = extra.map((x) => {
      const code = `${x.d}.${x.c}`;
      l.set(code, x);
      return { org: localizeText(x.i), code, fields: x.f.map(fanName) };
    });
    return { items: [...block.items, ...more], link: l };
  }, [block.items, list, direction]);

  // Ochish/yopishda bo'lim boshiga yoki ro'yxatdagi avvalgi joyga
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; if (!openId) return; }
    if (openId) {
      requestAnimationFrame(() => rootRef.current?.scrollIntoView({ block: 'start' }));
    } else if (listScroll != null) {
      const y = listScroll;
      listScroll = null;
      requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }));
    }
  }, [openId]);

  let detail = null;
  if (openId) {
    const council = list?.find((x) => x.id === openId);
    const code = council && [...link.entries()].find(([, x]) => x.id === openId)?.[0];
    const item = code && items.find((it) => it.code === code);
    detail = (
      <CouncilDetail
        key={openId}
        council={council}
        loading={!list && !listError}
        listError={listError}
        retry={retry}
        org={item?.org ?? (council ? localizeText(council.i) : '')}
        code={code ?? (council ? `${council.d}.${council.c}` : '')}
        fields={item ? fieldsOf(item, block) : council?.f.map(fanName) ?? []}
      />
    );
  }

  // Ro'yxat yashiriladi, o'chirilmaydi: qaytganda qidiruv va filtrlar saqlanib qoladi
  return (
    <section ref={rootRef} className="icouncils" aria-label={block.title}>
      <div hidden={Boolean(openId)}>
        <CouncilList block={block} items={items} link={link} />
      </div>
      {detail}
    </section>
  );
}

function CouncilList({ block, items, link }) {
  const [query, setQuery] = useState('');
  const [degree, setDegree] = useState('');
  const [field, setField] = useState('');
  const [wantMembers, setWantMembers] = useState(false);
  const { data: members } = useJson(wantMembers ? MEMBERS_URL : null);

  const groups = useMemo(() => {
    const out = [];
    for (const it of items) {
      const x = link.get(it.code);
      const c = {
        code: it.code,
        fields: fieldsOf(it, block),
        council: x,
        sp: x?.sp ?? [],
        names: (x && members?.[x.id]?.map((n) => [localizeText(n), norm(n)])) ?? [],
      };
      const g = out.find((y) => y.org === it.org);
      if (g) g.codes.push(c);
      else out.push({ org: it.org, codes: [c], hay: norm(it.org) });
    }
    return out;
  }, [items, link, block, members]);

  const total = (d) => items.filter((it) => degreeOf(it.code) === d).length;
  const fieldList = block.fields ?? [];
  const fieldCount = (f) => items.filter((it) => fieldsOf(it, block).includes(f)).length;

  const q = norm(query.trim());
  const isSpec = /^\d\d\.\d/.test(q);
  const shown = groups
    .map((g) => {
      let codes = g.codes.map((c) => ({ ...c, hits: [] }));
      if (degree) codes = codes.filter((c) => degreeOf(c.code) === degree);
      if (field) codes = codes.filter((c) => c.fields.includes(field));
      if (q && !g.hay.includes(q)) {
        codes = codes.filter((c) => {
          if (norm(c.code).includes(q)) return true;
          if (isSpec && c.sp.some((s) => s.startsWith(q))) return true;
          if (q.length > 2) c.hits = c.names.filter(([, n]) => n.includes(q)).map(([n]) => n);
          return c.hits.length > 0;
        });
      }
      return { ...g, codes };
    })
    .filter((g) => g.codes.length > 0);
  const shownCount = shown.reduce((n, g) => n + g.codes.length, 0);
  const reset = () => { setQuery(''); setDegree(''); setField(''); };

  return (
    <>
      <ul className="ifacts">
        <li><b>{items.length}</b><span>{t('councils.count')}</span></li>
        <li><b>{groups.length}</b><span>{t('councils.orgs')}</span></li>
        <li><b>{total('DSc')}</b><span>{t('councils.dsc')}</span></li>
        <li><b>{total('PhD')}</b><span>{t('councils.phd')}</span></li>
      </ul>

      <h2 className="ipage__h2">
        <span className="ipage__h2-ic"><Icon name={block.icon} /></span>
        {block.title}
      </h2>

      <div className="ifaq__tools">
        <label className="nfield nfield--search">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onFocus={() => setWantMembers(true)}
            onChange={(e) => { setWantMembers(true); setQuery(e.target.value); }}
            placeholder={t('councils.search2')}
            aria-label={t('councils.search2')}
          />
        </label>
        <div className="ifaq__chips" role="group" aria-label={t('degree.label')}>
          {['', 'DSc', 'PhD'].map((d) => (
            <button
              key={d || 'all'}
              type="button"
              className={`ifaq__chip${degree === d ? ' is-active' : ''}`}
              aria-pressed={degree === d}
              onClick={() => setDegree(d)}
            >
              {d && <Icon name={d === 'DSc' ? 'award' : 'cap'} size="sm" />}
              {d || t('all')} <em>{d ? total(d) : items.length}</em>
            </button>
          ))}
        </div>
        {fieldList.length > 1 && (
          <div className="ifaq__chips" role="group" aria-label={t('councils.field')}>
            {fieldList.map((f) => (
              <button
                key={f}
                type="button"
                className={`ifaq__chip${field === f ? ' is-active' : ''}`}
                aria-pressed={field === f}
                onClick={() => setField(field === f ? '' : f)}
              >
                {f} <em>{fieldCount(f)}</em>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="nresult" role="status">
        <span>{t('councils.found', { n: <b>{shownCount}</b>, m: <b>{shown.length}</b> })}</span>
        {(q || degree || field) && (
          <span className="ifaq__actions">
            <button type="button" onClick={reset}>
              {t('clear')} <Icon name="close" size="sm" />
            </button>
          </span>
        )}
      </div>

      {shown.length > 0 ? (
        <ul className="icouncil-list">
          {shown.map((g) => (
            <li key={g.org} className="icouncil">
              <span className="icouncil__ic"><Icon name="building" /></span>
              <div className="icouncil__body">
                <h3 className="icouncil__org"><Highlight text={g.org} q={q} /></h3>
                {unionFields(g.codes).length > 0 && (
                  <p className="icouncil__field">{unionFields(g.codes).join(' · ')}</p>
                )}
                <ul className="icouncil__codes" aria-label={t('councils.codes')}>
                  {g.codes.map((c) => <CodeChip key={c.code} c={c} q={q} />)}
                </ul>
              </div>
              {g.codes.length > 1 && <span className="icouncil__count">{t('councils.n', { n: g.codes.length })}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <div className="nempty">
          <Icon name="search" />
          <p>{t('nothingFound')}</p>
        </div>
      )}
    </>
  );
}

function CodeChip({ c, q }) {
  const d = degreeOf(c.code);
  const inner = (
    <>
      <span className="icode__deg">{d}</span>
      <code><Highlight text={c.code.slice(d.length + 1)} q={q} /></code>
    </>
  );
  const x = c.council;
  return (
    <li className="icode-item">
      {x && x.n > 0 ? (
        <Link
          className={`icode icode--${d.toLowerCase()} icode--link`}
          to={{ search: `?kengash=${x.id}` }}
          state={{ fromList: true }}
          title={`${t('councils.open')} · ${c.fields.join(', ')}`}
          onClick={() => { listScroll = window.scrollY; }}
        >
          {inner}
          <span className="icode__go">
            <Icon name="users" size="sm" />
            <b>{x.n}</b>
            <Icon name="chevronR" size="sm" />
          </span>
        </Link>
      ) : (
        <span className={`icode icode--${d.toLowerCase()}`} title={c.fields.join(', ')}>{inner}</span>
      )}
      {c.hits.length > 0 && (
        <small className="icode__hits">
          <Icon name="userCheck" size="sm" />
          <span>
            {c.hits.slice(0, 3).map((n, i) => <span key={n}>{i > 0 && ', '}<Highlight text={n} q={q} /></span>)}
            {c.hits.length > 3 && ` +${c.hits.length - 3}`}
          </span>
        </small>
      )}
    </li>
  );
}
