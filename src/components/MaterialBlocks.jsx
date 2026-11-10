import { useCallback, useEffect, useState } from 'react';
import ConsentFrame from './ConsentFrame';
import Lightbox from './Lightbox';
import RichText from './RichText';
import { localizeData, t } from '../i18n';

/** oak.uz material matnini yuklash: { status: 'loading' | 'ok' | 'missing' | 'error', item }, retry */
export function useMaterial(id, enabled = true) {
  const [state, setState] = useState({ status: 'loading', item: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const ctrl = new AbortController();
    setState({ status: 'loading', item: null });
    fetch(`/api/materiallar/${encodeURIComponent(id)}`, { signal: ctrl.signal })
      .then((r) => {
        if (r.status === 404) return { status: 'missing', item: null };
        // Statik hostingda SPA fallback index.html qaytarishi mumkin
        if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw new Error(String(r.status));
        return r.json().then((item) => ({ status: 'ok', item: localizeData(item) }));
      })
      .then(setState)
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', item: null }); });
    return () => ctrl.abort();
  }, [id, enabled, attempt]);

  return { ...(enabled ? state : { status: 'idle', item: null }), retry: () => setAttempt((n) => n + 1) };
}

/** Birinchi rasmni olib tashlaydi: u sahifa tepasidagi asosiy rasm bilan bir xil */
export function withoutFirstImage(blocks) {
  const at = blocks.findIndex((b) => b.type === 'images');
  if (at < 0) return blocks;
  const items = blocks[at].items.slice(1);
  return blocks.flatMap((b, i) => {
    if (i !== at) return [b];
    return items.length ? [{ ...b, items }] : [];
  });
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
        <button type="button" key={img.src} className="mdoc__image" onClick={() => setOpen(i)} aria-label={t('news.zoom', { n: i + 1 })}>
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
        <ConsentFrame className="mdoc__embed" src={block.src} label={title} height={block.height} loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" />
      );
    default: return null;
  }
}

/** Material matni: sarlavha, xatboshi, ro'yxat, rasm, jadval, video */
export default function MaterialBlocks({ blocks, title }) {
  return (
    <div className="mdoc">
      {blocks.map((b, i) => <Block key={i} block={b} title={title} />)}
    </div>
  );
}
