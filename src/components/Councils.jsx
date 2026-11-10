import { useState } from 'react';
import Icon from './Icon';
import Highlight from './Highlight';
import { foldSearch, t } from '../i18n';

/** Qidiruv uchun: kirill/lotin, eski/yangi alifbo, apostroflar — bir xil ko'rinishda */
const norm = (s) => foldSearch(s);

const degreeOf = (code) => (code.startsWith('PhD') ? 'PhD' : 'DSc');

/** Kengashning fan tarmoqlari: item.fields → block.field (bitta tarmoqli sahifalar) */
const fieldsOf = (it, block) => it.fields ?? (block.field ? [block.field] : []);

/** Bir nechta kodlarning fan tarmoqlari birlashmasi (tartib saqlanadi) */
const unionFields = (codes) => [...new Set(codes.flatMap((c) => c.fields))];

/**
 * Ilmiy kengashlar ro'yxati: muassasa bo'yicha guruhlangan kengash shifrlari,
 * qidiruv (kirill/lotin, shifr), DSc/PhD filtri va (bir nechta tarmoq bo'lsa) fan tarmog'i filtri.
 * block: { icon, title, field?, fields?: [nom], items: [{ org, code, fields?: [nom] }] }
 */
export default function Councils({ block }) {
  const [query, setQuery] = useState('');
  const [degree, setDegree] = useState('');
  const [field, setField] = useState('');
  const groups = [];
  for (const it of block.items) {
    const c = { code: it.code, fields: fieldsOf(it, block) };
    const g = groups.find((x) => x.org === it.org);
    if (g) g.codes.push(c);
    else groups.push({ org: it.org, codes: [c], hay: norm(it.org) });
  }
  const total = (d) => block.items.filter((it) => degreeOf(it.code) === d).length;
  const fieldList = block.fields ?? [];
  const fieldCount = (f) => block.items.filter((it) => fieldsOf(it, block).includes(f)).length;

  const q = norm(query.trim());
  const shown = groups
    .map((g) => {
      let codes = g.codes;
      if (degree) codes = codes.filter((c) => degreeOf(c.code) === degree);
      if (field) codes = codes.filter((c) => c.fields.includes(field));
      if (q && !g.hay.includes(q)) codes = codes.filter((c) => norm(c.code).includes(q));
      return { ...g, codes };
    })
    .filter((g) => g.codes.length > 0);
  const shownCount = shown.reduce((n, g) => n + g.codes.length, 0);
  const reset = () => { setQuery(''); setDegree(''); setField(''); };

  return (
    <section className="icouncils" aria-label={block.title}>
      <ul className="ifacts">
        <li><b>{block.items.length}</b><span>{t('councils.count')}</span></li>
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('councils.search')}
            aria-label={t('councils.search')}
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
              {d || t('all')} <em>{d ? total(d) : block.items.length}</em>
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
                  {g.codes.map((c) => {
                    const d = degreeOf(c.code);
                    return (
                      <li key={c.code} className={`icode icode--${d.toLowerCase()}`} title={c.fields.join(', ')}>
                        <span className="icode__deg">{d}</span>
                        <code><Highlight text={c.code.slice(d.length + 1)} q={q} /></code>
                      </li>
                    );
                  })}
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
    </section>
  );
}
