'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PageJump from '@/components/PageJump';
import { Icon, LoadState, PageHead, api, useDebounced, useFeedback } from '@/components/ui';
import { CATEGORIES, CATEGORY, LEADER, STATUSES, SUBJECT } from '@/lib/corruption-meta';
import { fmtDateTime } from '@/lib/format';
import { Gate, SecureBar, StatusPill, num, useCorr } from './shared';

const SIZE = 20;
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
const FILTERS = [
  { value: '', label: 'Hammasi' },
  { value: 'open', label: 'Jarayonda' },
  { value: 'unread', label: 'Yangi xabar bor' },
  ...STATUSES.map((s) => ({ value: s.key, label: s.label, tone: s.tone })),
];

function Kpis({ stats }) {
  const s = stats.byStatus;
  const open = (s.new ?? 0) + (s.review ?? 0) + (s.investigation ?? 0);
  const done = (s.closed ?? 0) + (s.rejected ?? 0);
  const items = [
    { label: 'Jami xabarlar', value: stats.total, icon: 'shield', tone: 'navy', sub: `${num(s.new ?? 0)} tasi yangi` },
    { label: 'Örganiş jarayonida', value: open, icon: 'progress', tone: 'warn', sub: `${num(s.investigation ?? 0)} ta xizmat tekşiruvi` },
    { label: 'Örganiş yakunlangan', value: done, icon: 'done', tone: 'good', sub: `${num(s.rejected ?? 0)} tasi tasdiqlanmagan` },
    { label: 'Vakolatli organlarga', value: s.referred ?? 0, icon: 'send', tone: 'info', sub: 'qonunbuzarlik alomatlari bilan' },
    { label: 'Rahbariyatga oid', value: stats.leadership, icon: 'alert', tone: 'bad', sub: 'alohida nazoratda' },
  ];
  return (
    <div className="kx-kpis">
      {items.map((k) => (
        <div key={k.label} className={`kx-kpi kx-kpi--${k.tone}`}>
          <span className="kx-kpi__ic"><Icon name={k.icon} /></span>
          <span className="kx-kpi__label">{k.label}</span>
          <b>{num(k.value)}</b>
          <small>{k.sub}</small>
        </div>
      ))}
    </div>
  );
}

function Monitor({ stats, onCategory, category }) {
  const max = Math.max(1, ...Object.values(stats.byCategory));
  const mMax = Math.max(1, ...stats.months.map((m) => m.c));
  const cats = CATEGORIES.map((c) => ({ ...c, n: stats.byCategory[c.key] ?? 0 })).sort((a, b) => b.n - a.n);
  return (
    <div className="kx-monitor">
      <section className="kx-card">
        <header className="kx-card__head">
          <h2><Icon name="chart" />Xabarlar toifalar böyiça</h2>
          <small>Bosib filtrlaş</small>
        </header>
        <ul className="kx-bars">
          {cats.map((c) => (
            <li key={c.key}>
              <button type="button" className={category === c.key ? 'is-on' : ''} onClick={() => onCategory(category === c.key ? '' : c.key)} disabled={!c.n && category !== c.key}>
                <span className="kx-bars__top"><span>{c.short}</span><b>{num(c.n)}</b></span>
                <span className="kx-bars__track"><i style={{ width: `${(c.n / max) * 100}%` }} /></span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="kx-card">
        <header className="kx-card__head">
          <h2><Icon name="calendar" />Oxirgi 12 oy</h2>
          <small>{num(stats.months.reduce((s, m) => s + m.c, 0))} ta xabar</small>
        </header>
        <div className="kx-months">
          {stats.months.map((m) => (
            <span key={m.m} className="kx-months__col" title={`${m.m}: ${m.c} ta`}>
              <i style={{ height: `${Math.max(3, (m.c / mMax) * 100)}%` }} className={m.c ? '' : 'is-zero'} />
              <em>{MONTHS[Number(m.m.slice(5)) - 1]}</em>
            </span>
          ))}
        </div>
        <div className="kx-subjects">
          {Object.entries(stats.bySubject).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => (
            <span key={k}><b>{num(n)}</b>{SUBJECT[k]?.label ?? k}</span>
          ))}
        </div>
      </section>

      <section className="kx-card kx-risk">
        <header className="kx-card__head">
          <h2><Icon name="alert" />Takroriy xabarlar</h2>
          <small>Xavf belgisi, isbotlangan qoidabuzarlik emas</small>
        </header>
        {stats.repeated.length ? (
          <ol className="kx-risk__list">
            {stats.repeated.map((o, i) => (
              <li key={o.name}>
                <span className="kx-risk__n">{i + 1}</span>
                <span className="kx-risk__name">{o.name}<small>Oxirgi: {fmtDateTime(o.last).slice(0, 10)}</small></span>
                <span className="kx-risk__count"><b>{o.n}</b> ta{o.open > 0 && <em>{o.open} ochiq</em>}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="kx-risk__empty"><Icon name="done" />Bir taşkilot yoki ilmiy kengaş haqida takroriy xabar yöq</p>
        )}
      </section>
    </div>
  );
}

export default function CorruptionClient() {
  const router = useRouter();
  const { toast } = useFeedback();
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [leadership, setLeadership] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [verifying, setVerifying] = useState(false);
  const dq = useDebounced(q);
  const params = new URLSearchParams({
    page, size: SIZE, ...(status && { status }), ...(category && { category }), ...(leadership && { leadership }), ...(dq && { q: dq }),
  });
  const { data, loading, error, locked, reload } = useCorr(`/corruption?${params}`);

  if (locked) return <Gate onUnlocked={reload} />;

  const reset = (fn) => (v) => { fn(v); setPage(1); };
  const stats = data?.stats;
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const filtered = Boolean(status || category || leadership || dq);

  const verify = async () => {
    setVerifying(true);
    try {
      const r = await api('/corruption/verify', { method: 'POST' });
      if (r.broken.length) toast(`Diqqat! Yaxlitligi buzilgan: ${r.broken.join(', ')}`, 'err');
      else toast(`${r.checked} ta xabar va jurnal tekşirildi — barçasi butun`);
    } catch (err) { toast(err.message, 'err'); }
    setVerifying(false);
  };

  return (
    <div className="kx">
      <SecureBar onLocked={() => { router.refresh(); reload(); }}>
        <button type="button" className="a-btn a-btn--sm kx-bar__ghost" onClick={verify} disabled={verifying}>
          <Icon name={verifying ? 'spin' : 'shield'} spin={verifying} />Yaxlitlikni tekşiriş
        </button>
      </SecureBar>

      <PageHead title="Korrupsiya xabarlari" desc="Saytdagi “Korrupsiya haqida xabar beriş” portali orqali kelgan xabarlar. Faqat Super administrator köradi." />

      {stats?.keySource === 'totp' && (
        <div className="kx-note" role="note">
          <Icon name="info" />
          <p>Şifrlaş kaliti TOTP_KEY dan hosil qilinmoqda. Alohida <code>CORRUPTION_KEY</code> qöyiş tavsiya etiladi — lekin faqat birinçi xabar kelişidan oldin: keyin almaştirilsa eski xabarlar oçilmaydi.</p>
        </div>
      )}
      {stats?.keySource === 'dev' && (
        <div className="kx-note kx-note--warn" role="note">
          <Icon name="alert" />
          <p>Ishlab çiqiş rejimi: şifrlaş kaliti berilmagan, sinov kaliti işlatilmoqda. Productionda <code>CORRUPTION_KEY</code> şart.</p>
        </div>
      )}

      {stats ? <><Kpis stats={stats} /><Monitor stats={stats} category={category} onCategory={reset(setCategory)} /></> : (
        <div className="kx-kpis" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="kx-kpi kx-ghost" />)}</div>
      )}

      <section className={`kx-panel${loading && data ? ' is-loading' : ''}`}>
        <div className="kx-toolbar">
          <label className="kx-search">
            <Icon name="search" />
            <input type="search" value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Raqam, taşkilot, şaxs yoki matn böyiça qidiriş" aria-label="Qidiriş" />
          </label>
          <select className="a-input kx-select" value={category} onChange={(e) => reset(setCategory)(e.target.value)} aria-label="Toifa">
            <option value="">Barça toifalar</option>
            {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.short}</option>)}
          </select>
          <select className="a-input kx-select" value={leadership} onChange={(e) => reset(setLeadership)(e.target.value)} aria-label="Rahbariyat">
            <option value="">Barça xabarlar</option>
            <option value="leadership">OAK rahbariyatiga oid</option>
            <option value="chair">OAK raisiga oid</option>
          </select>
        </div>
        <div className="kx-chips" role="radiogroup" aria-label="Holat">
          {FILTERS.map((f) => (
            <button key={f.value || 'all'} type="button" role="radio" aria-checked={status === f.value} className={`kx-chip${status === f.value ? ' is-on' : ''}`} onClick={() => reset(setStatus)(f.value)}>
              {f.tone && <i className={`kx-dot kx-dot--${f.tone}`} />}{f.label}
              {f.value && stats?.byStatus[f.value] > 0 && <em>{num(stats.byStatus[f.value])}</em>}
              {f.value === 'unread' && stats?.unread > 0 && <em className="is-hot">{num(stats.unread)}</em>}
            </button>
          ))}
          {filtered && <button type="button" className="kx-chip kx-chip--clear" onClick={() => { setStatus(''); setCategory(''); setLeadership(''); setQ(''); setPage(1); }}><Icon name="close" />Tozalaş</button>}
        </div>

        <LoadState loading={loading} error={error} onRetry={reload} empty={!items.length} emptyText={filtered ? 'Filtr böyiça xabar topilmadi' : 'Hali xabar kelmagan'}>
          <ul className="kx-list">
            {items.map((r) => {
              const cat = CATEGORY[r.category];
              return (
                <li key={r.id}>
                  <Link href={`/admin/korrupsiya/${r.id}`} className={`kx-row${r.status === 'new' ? ' is-new' : ''}${r.leadership !== 'no' ? ' is-lead' : ''}`}>
                    <span className="kx-row__ref">
                      <code>{r.ref}</code>
                      <small title={fmtDateTime(r.createdAt)}>{fmtDateTime(r.createdAt)}</small>
                    </span>
                    <span className="kx-row__main">
                      <span className="kx-row__title">
                        <b>{cat?.short ?? r.category}</b>
                        <span className="kx-row__who">{SUBJECT[r.subject]?.label}</span>
                        {r.organization && <span className="kx-row__org"><Icon name="org" />{r.organization}</span>}
                      </span>
                      <span className="kx-row__msg a-clamp">{r.broken ? 'Şifrni oçib bölmadi — kalitni tekşiring' : r.excerpt}</span>
                      <span className="kx-row__tags">
                        <span className={`kx-tag ${r.anonymous ? 'kx-tag--anon' : 'kx-tag--id'}`}><Icon name={r.anonymous ? 'eyeOff' : 'user'} />{r.anonymous ? 'Anonim' : 'Şaxsi ma’lumotlari bilan'}</span>
                        {r.leadership !== 'no' && <span className="kx-tag kx-tag--lead"><Icon name="alert" />{LEADER[r.leadership]?.short}</span>}
                        {r.files > 0 && <span className="kx-tag"><Icon name="file" />{r.files} ta dalil</span>}
                        {r.unread > 0 && <span className="kx-tag kx-tag--hot"><Icon name="forum" />{r.unread} ta yangi xabar</span>}
                        {r.source === 'legacy' && <span className="kx-tag">Eski forma</span>}
                      </span>
                    </span>
                    <span className="kx-row__side">
                      <StatusPill status={r.status} />
                      <Icon name="right" className="kx-row__go" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <PageJump page={page} pages={Math.max(1, Math.ceil(total / SIZE))} onChange={setPage} />
        </LoadState>
      </section>
    </div>
  );
}
