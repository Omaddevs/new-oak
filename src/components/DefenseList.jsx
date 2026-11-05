import { useEffect, useId, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Icon from './Icon';

/** Qidiruv uchun: kichik harf + turli apostroflarni bittaga keltirish */
const norm = (s) => s.toLowerCase().replace(/[‘’ʻʼ`´']/g, '\'').replace(/\s+/g, ' ');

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
export const kindOf = (label) => KINDS.find((k) => k.re.test(label)) ?? { key: 'other', icon: 'file' };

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
      <nav className="pager" aria-label="Sahifalar">
        <button type="button" className="pager__btn" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Oldingi">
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
        <button type="button" className="pager__btn" disabled={page === last} onClick={() => onChange(page + 1)} aria-label="Keyingi">
          <Icon name="chevronR" />
        </button>
      </nav>
      <form className="dpager__jump" onSubmit={go}>
        <label>
          Sahifaga o‘tish
          <input type="number" min="1" max={last} value={jump} onChange={(e) => setJump(e.target.value)} placeholder={`1–${last}`} />
        </label>
        <button type="submit" aria-label="O‘tish"><Icon name="chevronR" size="sm" /></button>
      </form>
    </div>
  );
}

function DefenseCard({ item }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const { pathname, search } = useLocation();
  const topic = item.fields.find((f) => kindOf(f.label).key === 'topic');
  const rest = item.fields.filter((f) => f !== topic);
  const sup = rest.find((f) => kindOf(f.label).key === 'sup');
  const org = rest.find((f) => kindOf(f.label).key === 'org');

  return (
    <article className={`dcard${open ? ' is-open' : ''}`}>
      <header className="dcard__head">
        <span className="dcard__meta">
          {item.degree && <span className={`dcard__deg dcard__deg--${item.degree.toLowerCase()}`}>{item.degree}</span>}
          <span className="dcard__date"><Icon name="calendar" size="sm" />{item.date}</span>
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
          const k = kindOf(f.label);
          return (
            <div key={`${f.label}${f.value.slice(0, 24)}`} className="dcard__field">
              <dt><Icon name={k.icon} size="sm" />{f.label || 'Izoh'}</dt>
              <dd>{f.value}</dd>
            </div>
          );
        })}
      </dl>

      <footer className="dcard__foot">
        {rest.length > 0 && (
          <button type="button" className="dcard__toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((v) => !v)}>
            {open ? 'Qisqartirish' : 'Barcha ma’lumotlar'} <Icon name="chevron" size="sm" />
          </button>
        )}
        {/^\d+$/.test(item.id) ? (
          <Link to={`/himoya-elonlari/${item.id}`} state={{ from: pathname + search }} className="idoc__btn idoc__btn--ghost">
            To‘liq o‘qish <Icon name="chevronR" size="sm" />
          </Link>
        ) : (
          <a href={item.href} target="_blank" rel="noopener noreferrer" className="idoc__btn idoc__btn--ghost">
            <Icon name="external" size="sm" />oak.uz da ochish
          </a>
        )}
      </footer>
    </article>
  );
}

/** Himoya e'lonlari ro'yxati: oak.uz/page/{list} dan jonli (/api/elonlar), sahifalash URL'da (?sahifa=N) */
export default function DefenseList({ block }) {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('sahifa')) || 1);
  const [state, setState] = useState({ status: 'loading', data: null });
  const [query, setQuery] = useState('');
  const [degree, setDegree] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ status: 'loading', data: s.data }));
    fetch(`/api/elonlar?list=${block.list}&page=${page}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => setState({ status: 'ok', data }))
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', data: null }); });
    return () => ctrl.abort();
  }, [block.list, page, retry]);

  const goto = (n) => {
    const next = new URLSearchParams(params);
    if (n > 1) next.set('sahifa', String(n)); else next.delete('sahifa');
    setParams(next);
    setQuery('');
    setDegree('');
    document.querySelector('.dlist')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const items = state.data?.items ?? [];
  const last = state.data?.lastPage ?? page;
  const q = norm(query.trim());
  const shown = items.filter((it) => (!degree || it.degree === degree)
    && (!q || norm(`${it.title} ${it.fields.map((f) => f.value).join(' ')}`).includes(q)));
  const count = (d) => items.filter((it) => it.degree === d).length;

  return (
    <section className="dlist" aria-label={block.title} aria-busy={state.status === 'loading'}>
      <div className="ifaq__tools">
        <label className="nfield nfield--search">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ushbu sahifadan izlash: F.I.Sh., mavzu, shifr, kengash…"
            aria-label="Ushbu sahifadagi e’lonlardan izlash"
          />
        </label>
        <div className="ifaq__chips" role="group" aria-label="Ilmiy daraja">
          <button type="button" className={`ifaq__chip${degree ? '' : ' is-active'}`} aria-pressed={!degree} onClick={() => setDegree('')}>
            Barchasi <em>{items.length}</em>
          </button>
          {['PhD', 'DSc'].map((d) => (
            <button
              key={d}
              type="button"
              className={`ifaq__chip${degree === d ? ' is-active' : ''}`}
              aria-pressed={degree === d}
              onClick={() => setDegree(degree === d ? '' : d)}
            >
              <Icon name={d === 'DSc' ? 'award' : 'cap'} size="sm" />{d === 'DSc' ? 'Fan doktori (DSc)' : 'Falsafa doktori (PhD)'} <em>{count(d)}</em>
            </button>
          ))}
        </div>
      </div>

      <div className="nresult" role="status">
        <span>
          {state.data ? <>Sahifa <b>{page}</b> / {last} · ko‘rsatilmoqda: <b>{shown.length}</b> ta e’lon</> : 'Yuklanmoqda…'}
        </span>
        <a href={`${block.source}${page > 1 ? `?page=${page}` : ''}`} target="_blank" rel="noopener noreferrer">
          Manba: oak.uz <Icon name="external" size="sm" />
        </a>
      </div>

      {state.status === 'error' && (
        <div className="nempty">
          <Icon name="alert" />
          <p>E’lonlarni yuklab bo‘lmadi. Internet aloqasini tekshiring yoki birozdan so‘ng qayta urinib ko‘ring.</p>
          <span className="dlist__err">
            <button type="button" className="idoc__btn" onClick={() => setRetry((n) => n + 1)}>Qayta urinish</button>
            <a href={block.source} target="_blank" rel="noopener noreferrer" className="idoc__btn idoc__btn--ghost">
              <Icon name="external" size="sm" />oak.uz da ko‘rish
            </a>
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
          <p>Bu sahifada mos e’lon topilmadi. Boshqa so‘z bilan izlang yoki keyingi sahifalarni ko‘ring.</p>
        </div>
      ))}

      {state.data && <Pager page={page} last={last} onChange={goto} />}
    </section>
  );
}
