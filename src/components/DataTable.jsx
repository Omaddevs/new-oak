import { useMemo, useState } from 'react';
import Icon from './Icon';
import RichText from './RichText';
import { Pager } from './DefenseList';

/** Qidiruv uchun: belgilashsiz matn, kichik harf, apostroflar bir xil */
const plain = (s) => String(s)
  .replace(/\[([^\]]+)\]\((?:[^()\s]|\([^()\s]*\))+\)/g, '$1')
  .replace(/\*\*/g, '')
  .toLowerCase()
  .replace(/[‘’ʻʼ`´']/g, '\'')
  .replace(/\s+/g, ' ');

/** Katak: bir nechta qator bo'lishi mumkin, [matn](havola) va **qalin** ishlaydi */
function Cell({ value }) {
  const lines = String(value).split('\n');
  if (lines.length === 1) return <RichText text={value} />;
  return lines.map((l, i) => <p key={i}><RichText text={l} /></p>);
}

/**
 * Jadval bloki.
 *   { type: 'table', icon, title, lead?, columns: ['...'], rows: [['...']], search?: 'Izlash matni', pageSize?: 25 }
 * Uzun matnli jadval kichik ekranda kartalarga aylanadi, qisqa qiymatlilari o'z holicha qoladi.
 */
export default function DataTable({ block }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const all = useMemo(() => block.rows.map((cells) => ({ cells, hay: plain(cells.join(' ')) })), [block.rows]);
  const stack = useMemo(() => block.rows.some((r) => r.some((c) => String(c).length > 60)), [block.rows]);

  const q = plain(query.trim());
  const shown = q ? all.filter((r) => r.hay.includes(q)) : all;
  const size = block.pageSize || shown.length || 1;
  const last = Math.max(1, Math.ceil(shown.length / size));
  const current = Math.min(page, last);
  const rows = shown.slice((current - 1) * size, current * size);

  const onQuery = (v) => { setQuery(v); setPage(1); };

  return (
    <section className="ipage__block dtable-wrap">
      <h2 className="ipage__h2">
        {block.icon && <span className="ipage__h2-ic"><Icon name={block.icon} /></span>}
        {block.title}
      </h2>
      {block.lead && <p className="idocs__lead">{block.lead}</p>}

      {block.search && (
        <>
          <label className="nfield nfield--search dtable__search">
            <Icon name="search" />
            <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={block.search} aria-label={block.search} />
          </label>
          <div className="nresult" role="status">
            <span>
              Topildi: <b>{shown.length}</b> ta
              {last > 1 && <> · sahifa <b>{current}</b> / {last}</>}
            </span>
            {q && (
              <span className="ifaq__actions">
                <button type="button" onClick={() => onQuery('')}>Tozalash <Icon name="close" size="sm" /></button>
              </span>
            )}
          </div>
        </>
      )}

      {rows.length > 0 ? (
        <div className={`dtable__scroll${stack ? ' dtable__scroll--stack' : ''}`}>
          <table className="dtable">
            <thead>
              <tr>{block.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.cells.join('|')}>
                  {r.cells.map((c, i) => (
                    <td key={i} data-label={block.columns[i]}><Cell value={c} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="nempty">
          <Icon name="search" />
          <p>Hech narsa topilmadi. Boshqa so‘z bilan izlab ko‘ring.</p>
        </div>
      )}

      <Pager page={current} last={last} onChange={setPage} />
    </section>
  );
}
