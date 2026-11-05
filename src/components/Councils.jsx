import { useState } from 'react';
import Icon from './Icon';

/** Qidiruv uchun: kichik harf + turli apostroflarni bittaga keltirish */
const norm = (s) => s.toLowerCase().replace(/[‘’ʻʼ`´']/g, '\'').replace(/\s+/g, ' ');

/** O'zbek kirill → lotin (qidiruvda "Toshkent" ham "Тошкент"ni topishi uchun) */
const CYR = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '\'',
  ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o\'', қ: 'q', ғ: 'g\'', ҳ: 'h',
};
const toLatin = (s) => [...s.toLowerCase()].map((ch) => CYR[ch] ?? ch).join('');

const degreeOf = (code) => (code.startsWith('PhD') ? 'PhD' : 'DSc');

/** Topilgan bo'lakni ajratib ko'rsatish (faqat aynan mos kelsa; lotin orqali topilganda ajratilmaydi) */
function Mark({ text, q }) {
  if (!q) return text;
  const n = norm(text);
  const out = [];
  let from = 0;
  for (let i = n.indexOf(q); i !== -1; i = n.indexOf(q, i + q.length)) {
    if (i > from) out.push(text.slice(from, i));
    out.push(<mark key={i}>{text.slice(i, i + q.length)}</mark>);
    from = i + q.length;
  }
  out.push(text.slice(from));
  return out;
}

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
    else groups.push({ org: it.org, codes: [c], hay: norm(`${it.org} ${toLatin(it.org)}`) });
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
        <li><b>{block.items.length}</b><span>ilmiy kengash</span></li>
        <li><b>{groups.length}</b><span>muassasa</span></li>
        <li><b>{total('DSc')}</b><span>DSc kengashi</span></li>
        <li><b>{total('PhD')}</b><span>PhD kengashi</span></li>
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
            placeholder="Muassasa nomi yoki kengash shifri bo‘yicha izlash"
            aria-label="Muassasa nomi yoki kengash shifri bo‘yicha izlash"
          />
        </label>
        <div className="ifaq__chips" role="group" aria-label="Ilmiy daraja">
          {['', 'DSc', 'PhD'].map((d) => (
            <button
              key={d || 'all'}
              type="button"
              className={`ifaq__chip${degree === d ? ' is-active' : ''}`}
              aria-pressed={degree === d}
              onClick={() => setDegree(d)}
            >
              {d && <Icon name={d === 'DSc' ? 'award' : 'cap'} size="sm" />}
              {d || 'Barchasi'} <em>{d ? total(d) : block.items.length}</em>
            </button>
          ))}
        </div>
        {fieldList.length > 1 && (
          <div className="ifaq__chips" role="group" aria-label="Fan tarmog‘i">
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
        <span>Topildi: <b>{shownCount}</b> ta kengash, <b>{shown.length}</b> ta muassasa</span>
        {(q || degree || field) && (
          <span className="ifaq__actions">
            <button type="button" onClick={reset}>
              Tozalash <Icon name="close" size="sm" />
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
                <h3 className="icouncil__org"><Mark text={g.org} q={q} /></h3>
                {unionFields(g.codes).length > 0 && (
                  <p className="icouncil__field">{unionFields(g.codes).join(' · ')}</p>
                )}
                <ul className="icouncil__codes" aria-label="Kengash shifrlari">
                  {g.codes.map((c) => {
                    const d = degreeOf(c.code);
                    return (
                      <li key={c.code} className={`icode icode--${d.toLowerCase()}`} title={c.fields.join(', ')}>
                        <span className="icode__deg">{d}</span>
                        <code><Mark text={c.code.slice(d.length + 1)} q={q} /></code>
                      </li>
                    );
                  })}
                </ul>
              </div>
              {g.codes.length > 1 && <span className="icouncil__count">{g.codes.length} ta</span>}
            </li>
          ))}
        </ul>
      ) : (
        <div className="nempty">
          <Icon name="search" />
          <p>Hech narsa topilmadi. Boshqa so‘z bilan izlab ko‘ring.</p>
        </div>
      )}
    </section>
  );
}
