'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAdmin } from '@/components/AdminShell';
import PageJump from '@/components/PageJump';
import { Icon, LoadState, PageHead, StatusBadge, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';
import './appeals.css';

const SIZE = 20;
const KINDS = [
  { value: '', label: 'Barça murojaatlar', desc: 'Formalar va chatdan kelganlar', icon: 'appeals' },
  { value: 'contact', label: 'Onlayn murojaat', desc: '“Boğlaniş” formasi', icon: 'forum' },
  { value: 'corruption', label: 'Korrupsiya böyiça', desc: 'Korrupsiyaga qarşi forma', icon: 'shield' },
  { value: 'chat', label: 'Chat orqali', desc: 'Sayt chat-botidagi “Adminga yoziş”', icon: 'send' },
];
const KIND_LABEL = { contact: 'Onlayn murojaat', corruption: 'Korrupsiya böyiça', chat: 'Chat orqali' };
const KIND_ICON = { contact: 'forum', corruption: 'shield', chat: 'send' };
const PERSON = { jismoniy: 'Jismoniy şaxs', yuridik: 'Yuridik şaxs' };
const STATUSES = [
  { value: 'new', label: 'Yangi', hint: 'javob kutmoqda', icon: 'dot' },
  { value: 'in_progress', label: 'Körib çiqilmoqda', hint: 'jarayonda', icon: 'progress' },
  { value: 'done', label: 'Yakunlangan', hint: 'javob berilgan', icon: 'done' },
  { value: 'rejected', label: 'Rad etilgan', hint: 'asossiz', icon: 'reject' },
];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

const num = (n) => (n ?? 0).toLocaleString('ru-RU').replace(/ /g, ' ');
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// Bazadagi UTC vaqt -> Toshkent sanasi (YYYY-MM-DD) va soati
const TZ = 5 * 3600e3;
const toDate = (v) => new Date(`${String(v).replace(' ', 'T')}Z`);
const tashDay = (ms) => new Date(ms + TZ).toISOString().slice(0, 10);
const dayLabel = (iso) => {
  const today = tashDay(Date.now());
  if (iso === today) return 'Bugun';
  if (iso === tashDay(Date.now() - 86400e3)) return 'Keça';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d}-${MONTHS[m - 1]}${y === Number(today.slice(0, 4)) ? '' : `, ${y}`}`;
};
const ago = (v) => {
  const d = toDate(v);
  const s = (Date.now() - d.getTime()) / 1000;
  if (Number.isNaN(s)) return '';
  if (s < 60) return 'hozirgina';
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
  return fmtDateTime(v).slice(-5);
};
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

function Avatar({ name, kind, size }) {
  return <span className={`ap-ava ap-ava--${kind}${size ? ` ap-ava--${size}` : ''}`} aria-hidden="true">{initials(name)}</span>;
}

/* ---------- Ko'rsatkichlar ---------- */
function Overview({ stats, total, status, onStatus }) {
  if (!stats) {
    return <div className="ap-overview" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="ap-ghost" />)}</div>;
  }
  const max = Math.max(1, ...stats.daily.map((d) => d.c));
  const week = stats.daily.slice(-7).reduce((s, d) => s + d.c, 0);
  const prev = stats.daily.slice(0, 7).reduce((s, d) => s + d.c, 0);
  const today = stats.daily.at(-1)?.c ?? 0;
  const diff = week - prev;
  return (
    <div className="ap-overview">
      <div className="ap-hero">
        <div className="ap-hero__text">
          <span>Jami murojaatlar</span>
          <b>{num(total)}</b>
          <small>
            Bugun <i>+{num(today)}</i> · 7 kunda {num(week)}
            {diff !== 0 && <em className={diff > 0 ? 'is-up' : 'is-down'}><Icon name={diff > 0 ? 'caretUp' : 'caretDown'} />{num(Math.abs(diff))}</em>}
          </small>
        </div>
        <div className="ap-hero__plot">
          <div className="ap-hero__bars">
            {stats.daily.map((d, i) => (
              <span key={d.d} className="ap-hero__col" data-tip={`${dayLabel(d.d)}: ${d.c} ta`}>
                <i style={{ height: `${Math.max(4, (d.c / max) * 100)}%`, animationDelay: `${i * 25}ms` }} className={d.c ? '' : 'is-zero'} />
              </span>
            ))}
          </div>
          <div className="ap-hero__axis"><span>14 kun oldin</span><span>Bugun</span></div>
        </div>
      </div>
      {STATUSES.map((s) => {
        const c = stats.byStatus[s.value] ?? 0;
        const active = status === s.value;
        return (
          <button key={s.value} type="button" className={`ap-kpi ap-kpi--${s.value}${active ? ' is-active' : ''}`} onClick={() => onStatus(active ? '' : s.value)} aria-pressed={active}>
            <span className="ap-kpi__head"><span className="ap-kpi__ic"><Icon name={s.icon} /></span>{s.label}</span>
            <b>{num(c)}</b>
            <small>{pct(c, total)}% · {s.hint}</small>
            <span className="ap-kpi__bar"><i style={{ width: `${pct(c, total)}%` }} /></span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Yon panel: murojaatni ko'rish va holatini o'zgartirish ---------- */
function Drawer({ appeal, pos, onPrev, onNext, onClose, onSaved, onRemoved }) {
  const { can } = useAdmin();
  const { toast, confirm } = useFeedback();
  const [status, setStatus] = useState(appeal.status);
  const [note, setNote] = useState(appeal.note ?? '');
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);
  const keys = useRef({});
  keys.current = { onClose, onPrev, onNext };
  const dirty = status !== appeal.status || note !== (appeal.note ?? '');

  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('.a-modal')) return;
      if (e.key === 'Escape') keys.current.onClose();
      if (/input|textarea|select/i.test(document.activeElement?.tagName ?? '')) return;
      if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); keys.current.onPrev?.(); }
      if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); keys.current.onNext?.(); }
    };
    document.addEventListener('keydown', onKey);
    const prev = document.activeElement;
    ref.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, []);

  const save = async (next = status) => {
    setSaving(true);
    try {
      await api(`/appeals/${appeal.id}`, { method: 'PATCH', body: { status: next, note } });
      toast('Murojaat yangilandi');
      onSaved({ ...appeal, status: next, note });
    } catch (err) {
      toast(err.message, 'err');
    }
    setSaving(false);
  };

  const remove = async () => {
    const ok = await confirm({ title: 'Murojaatni öçiriş', text: 'Murojaat butunlay öçiriladi va tiklab bölmaydi.', action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/appeals/${appeal.id}`, { method: 'DELETE' });
      toast('Murojaat öçirildi');
      onRemoved();
    } catch (err) { toast(err.message, 'err'); }
  };

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); toast('Nusxa olindi'); } catch { toast('Nusxa olib bölmadi', 'err'); }
  };

  const tel = appeal.phone?.replace(/[^\d+]/g, '');
  const details = [
    ['Şaxs turi', PERSON[appeal.person_type] ?? appeal.person_type],
    ['Manzil', appeal.address],
    ['Kelib tuşgan', fmtDateTime(appeal.created_at)],
    appeal.updated_at && appeal.updated_at !== appeal.created_at && ['Oxirgi özgariş', fmtDateTime(appeal.updated_at)],
  ].filter((d) => d && d[1]);

  return createPortal(
    <div className="ap-drawer" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="ap-drawer__box" role="dialog" aria-modal="true" aria-label={`Murojaat №${appeal.id}`} tabIndex={-1} ref={ref}>
        <header className="ap-drawer__head">
          <span className="ap-drawer__id">Murojaat №{appeal.id}</span>
          {pos && <span className="ap-drawer__pos">{pos}</span>}
          <span className="ap-drawer__nav">
            <button type="button" className="a-iconbtn" onClick={onPrev} disabled={!onPrev} aria-label="Oldingi" title="Oldingi (↑)"><Icon name="caretUp" /></button>
            <button type="button" className="a-iconbtn" onClick={onNext} disabled={!onNext} aria-label="Keyingi" title="Keyingi (↓)"><Icon name="caretDown" /></button>
            <button type="button" className="a-iconbtn" onClick={onClose} aria-label="Yopiş" title="Yopiş (Esc)"><Icon name="close" /></button>
          </span>
        </header>

        <div className="ap-drawer__body">
          <div className="ap-person">
            <Avatar name={appeal.name} kind={appeal.kind} size="lg" />
            <div className="ap-person__text">
              <h2>{appeal.name}</h2>
              <div className="ap-person__tags">
                <span className={`ap-kind ap-kind--${appeal.kind}`}><Icon name={KIND_ICON[appeal.kind] ?? 'forum'} />{KIND_LABEL[appeal.kind]}</span>
                <StatusBadge status={appeal.status} />
              </div>
            </div>
          </div>

          <div className="ap-contacts">
            {appeal.email && (
              <div className="ap-contact">
                <span className="ap-contact__ic"><Icon name="mail" /></span>
                <a href={`mailto:${appeal.email}`}>{appeal.email}</a>
                <button type="button" className="a-iconbtn" onClick={() => copy(appeal.email)} aria-label="E-mailni nusxalaş" title="Nusxalaş"><Icon name="copy" /></button>
              </div>
            )}
            {appeal.phone && (
              <div className="ap-contact">
                <span className="ap-contact__ic"><Icon name="phone" /></span>
                <a href={`tel:${tel}`}>{appeal.phone}</a>
                <button type="button" className="a-iconbtn" onClick={() => copy(appeal.phone)} aria-label="Telefonni nusxalaş" title="Nusxalaş"><Icon name="copy" /></button>
              </div>
            )}
          </div>

          <section className="ap-sec">
            <h3>Murojaat matni</h3>
            <div className="ap-msg">
              {appeal.subject && <b>{appeal.subject}</b>}
              <p>{appeal.message}</p>
            </div>
          </section>

          {details.length > 0 && (
            <section className="ap-sec">
              <h3>Ma’lumotlar</h3>
              <dl className="ap-dl">
                {details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </section>
          )}

          <section className="ap-sec">
            <h3>Holat</h3>
            <div className="ap-status" role="radiogroup" aria-label="Holat">
              {STATUSES.map((s) => (
                <button key={s.value} type="button" role="radio" aria-checked={status === s.value} className={`ap-status__btn ap-status__btn--${s.value}${status === s.value ? ' is-active' : ''}`} onClick={() => setStatus(s.value)}>
                  <Icon name={s.icon} />{s.label}
                </button>
              ))}
            </div>
          </section>

          <section className="ap-sec">
            <h3>Xodim izohi <small>faqat admin panelda körinadi</small></h3>
            <textarea className="ap-note" rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Masalan: javob xati yuborildi, ijroçi — kadrlar bölimi" />
          </section>
        </div>

        <footer className="ap-drawer__foot">
          {appeal.status === 'new' && !dirty ? (
            <button type="button" className="a-btn" onClick={() => save('in_progress')} disabled={saving}><Icon name={saving ? 'spin' : 'progress'} spin={saving} />Körib çiqişni boşlaş</button>
          ) : (
            <button type="button" className="a-btn" onClick={() => save()} disabled={saving || !dirty}><Icon name={saving ? 'spin' : 'check'} spin={saving} />Saqlaş</button>
          )}
          {appeal.email && <a className="a-btn a-btn--ghost" href={`mailto:${appeal.email}?subject=${encodeURIComponent(`Murojaatingiz №${appeal.id} böyiça`)}`}><Icon name="send" />Javob yoziş</a>}
          {can('users') && <button type="button" className="a-iconbtn a-iconbtn--danger ap-drawer__del" onClick={remove} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>}
        </footer>
      </aside>
    </div>,
    document.body,
  );
}

export default function AppealsClient() {
  const sp = useSearchParams();
  const router = useRouter();
  const [kind, setKind] = useState('');
  const [status, setStatus] = useState(sp.get('status') ?? '');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [patched, setPatched] = useState({});
  const [held, setHeld] = useState(null);
  const searchRef = useRef(null);
  const topRef = useRef(null);
  const dq = useDebounced(q);
  const params = new URLSearchParams({ ...(kind && { kind }), ...(status && { status }), ...(dq && { q: dq }) });
  const { data, loading, error, reload } = useLoad(`/appeals?${new URLSearchParams({ page, size: SIZE, ...Object.fromEntries(params) })}`);

  // Saqlangandan keyin ro'yxat qayta yuklanguncha o'zgarish darhol ko'rinsin
  useEffect(() => { setPatched({}); }, [data]);
  const items = (data?.items ?? []).map((a) => patched[a.id] ?? a);

  // Boshqaruv panelidan ?id=5 bilan kelganda shu murojaat ochiladi
  const wantId = Number(sp.get('id')) || null;
  useEffect(() => {
    if (wantId && data?.items.some((a) => a.id === wantId)) setOpenId(wantId);
  }, [wantId, data]);

  // "/" qidiruvga o'tadi
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || /input|textarea|select/i.test(document.activeElement?.tagName ?? '') || document.querySelector('.a-modal, .ap-drawer')) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const reset = (fn) => (v) => { fn(v); setPage(1); };
  const goPage = (n) => { setPage(n); topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const closeDetail = () => {
    setOpenId(null);
    setHeld(null);
    if (wantId) router.replace('/admin/murojaatlar');
  };

  const stats = data?.stats;
  const kinds = stats?.kinds;
  const scopeTotal = stats ? Object.values(stats.byStatus).reduce((s, c) => s + c, 0) : 0;
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const from = total ? (page - 1) * SIZE + 1 : 0;
  const to = Math.min(total, page * SIZE);
  const filtered = Boolean(dq || status);

  const idx = items.findIndex((a) => a.id === openId);
  // Saqlangan murojaat filtrdan chiqib ketsa ham panel yopilmaydi
  const open = idx >= 0 ? items[idx] : held?.id === openId ? held : null;

  const groups = [];
  for (const a of items) {
    const day = tashDay(toDate(a.created_at).getTime());
    const last = groups.at(-1);
    if (last?.day === day) last.items.push(a); else groups.push({ day, items: [a] });
  }

  const kindCount = (v) => {
    if (!kinds) return null;
    if (!v) return Object.values(kinds).reduce((s, k) => ({ total: s.total + k.total, new: s.new + k.new }), { total: 0, new: 0 });
    return kinds[v];
  };

  let emptyText = 'Hali murojaat kelmagan. Saytdagi formalar orqali yuborilganlar şu yerda paydo böladi.';
  if (dq) emptyText = `“${dq}” böyiça heç narsa topilmadi. Boşqaça yozib köring.`;
  else if (status) emptyText = `“${STATUSES.find((s) => s.value === status)?.label}” holatidagi murojaat yöq.`;

  return (
    <div className="ap">
      <PageHead title="Murojaatlar" desc="Saytdagi “Onlayn murojaat”, korrupsiya böyiça forma va chat-botdan kelgan murojaatlar">
        <a className="a-btn a-btn--ghost" href={`/api/admin/appeals/export?${params}`}><Icon name="download" />CSV yuklab oliş</a>
      </PageHead>

      <div className="ap-kinds" role="tablist" aria-label="Murojaat turi">
        {KINDS.map((k) => {
          const c = kindCount(k.value);
          const active = kind === k.value;
          return (
            <button key={k.value} type="button" role="tab" aria-selected={active} className={`ap-kindtab ap-kindtab--${k.value || 'all'}${active ? ' is-active' : ''}`} onClick={() => reset(setKind)(k.value)}>
              <span className="ap-kindtab__ic"><Icon name={k.icon} /></span>
              <span className="ap-kindtab__text"><b>{k.label}</b><small>{k.desc}</small></span>
              <span className="ap-kindtab__nums">
                <span className="ap-kindtab__count">{c ? num(c.total) : '…'}</span>
                {c?.new > 0 && <span className="ap-kindtab__new">{num(c.new)} yangi</span>}
              </span>
            </button>
          );
        })}
      </div>

      <Overview stats={stats} total={scopeTotal} status={status} onStatus={reset(setStatus)} />

      <section className={`ap-panel${loading && data ? ' is-loading' : ''}`} ref={topRef}>
        <div className="ap-panel__progress" aria-hidden="true" />
        <div className="ap-toolbar">
          <label className="ap-search">
            <Icon name="search" />
            <input ref={searchRef} type="search" value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Ism, e-mail, telefon yoki matn böyiça qidiriş" aria-label="Qidiriş" />
            {q ? <button type="button" onClick={() => reset(setQ)('')} aria-label="Tozalaş"><Icon name="close" /></button> : <kbd>/</kbd>}
          </label>
          <div className="ap-seg" role="radiogroup" aria-label="Holat">
            {[{ value: '', label: 'Hammasi' }, ...STATUSES].map((s) => (
              <button key={s.value} type="button" role="radio" aria-checked={status === s.value} className={status === s.value ? 'is-active' : ''} onClick={() => reset(setStatus)(s.value)}>
                {s.value && <i className={`ap-dot ap-dot--${s.value}`} />}{s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="ap-summary">
          <span>{total ? <><b>{num(from)}–{num(to)}</b> / {num(total)} ta murojaat</> : 'Murojaat topilmadi'}</span>
          {filtered && <button type="button" onClick={() => { setQ(''); setStatus(''); setPage(1); }}><Icon name="close" />Filtrlarni tozalaş</button>}
        </div>

        {!error && !loading && !items.length ? (
          <div className="ap-empty">
            <span className="ap-empty__ic"><Icon name={filtered ? 'search' : 'appeals'} /></span>
            <b>{filtered ? 'Heç narsa topilmadi' : 'Murojaatlar qutisi böş'}</b>
            <p>{emptyText}</p>
            {filtered && <button type="button" className="a-btn a-btn--ghost" onClick={() => { setQ(''); setStatus(''); setPage(1); }}><Icon name="restore" />Filtrlarni tozalaş</button>}
          </div>
        ) : (
          <LoadState loading={loading} error={error} onRetry={reload} empty={!items.length}>
            <div className="ap-groups">
              {groups.map((g) => (
                <section key={g.day} className="ap-group">
                  <h3 className="ap-group__head"><Icon name="calendar" />{dayLabel(g.day)}<em>{g.items.length}</em></h3>
                  <ul>
                    {g.items.map((a) => (
                      <li key={a.id} className={`ap-row${a.status === 'new' ? ' is-new' : ''}${openId === a.id ? ' is-open' : ''}`}>
                        <button type="button" className="ap-row__main" onClick={() => setOpenId(a.id)}>
                          <Avatar name={a.name} kind={a.kind} />
                          <span className="ap-row__text">
                            <span className="ap-row__top">
                              <b>{a.name}</b>
                              <span className="ap-row__time" title={fmtDateTime(a.created_at)}>{ago(a.created_at)}</span>
                            </span>
                            <span className="ap-row__msg a-clamp">{a.subject && <strong>{a.subject} — </strong>}{a.message}</span>
                            <span className="ap-row__meta">
                              <span className={`ap-kind ap-kind--${a.kind}`}><Icon name={KIND_ICON[a.kind] ?? 'forum'} />{KIND_LABEL[a.kind]}</span>
                              <StatusBadge status={a.status} />
                              <span className="ap-row__mail"><Icon name="mail" />{a.email}</span>
                              {a.note && <span className="ap-row__note" title={a.note}><Icon name="edit" />izoh</span>}
                              <span className="ap-row__id">№{a.id}</span>
                            </span>
                          </span>
                          <Icon name="right" className="ap-row__go" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <PageJump page={page} pages={pages} onChange={goPage} />
          </LoadState>
        )}
      </section>

      {open && (
        <Drawer
          key={open.id}
          appeal={open}
          pos={idx >= 0 ? `${from + idx} / ${num(total)}` : ''}
          onPrev={idx > 0 ? () => setOpenId(items[idx - 1].id) : null}
          onNext={idx >= 0 && idx < items.length - 1 ? () => setOpenId(items[idx + 1].id) : null}
          onClose={closeDetail}
          onSaved={(a) => { setHeld(a); setPatched((p) => ({ ...p, [a.id]: a })); reload(); router.refresh(); }}
          onRemoved={() => { closeDetail(); reload(); router.refresh(); }}
        />
      )}
    </div>
  );
}
