'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Icon, PageHead, useDebounced, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';
import './audit.css';

const SIZE = 40;
const TZ = 'Asia/Tashkent';
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const WEEKDAYS = ['yakşanba', 'duşanba', 'seşanba', 'çorşanba', 'payşanba', 'juma', 'şanba'];

const ACTION = {
  create: { label: 'Qöşdi', icon: 'plus', tone: 'good' },
  update: { label: 'Özgartirdi', icon: 'edit', tone: 'info' },
  delete: { label: 'Öçirdi', icon: 'trash', tone: 'bad' },
  restore: { label: 'Tikladi', icon: 'restore', tone: 'warn' },
  export: { label: 'Yuklab oldi', icon: 'download', tone: 'violet' },
  login: { label: 'Kirdi', icon: 'arrowRight', tone: 'muted' },
  login_failed: { label: 'Kiriş xatosi', icon: 'alert', tone: 'bad' },
  password: { label: 'Parol', icon: 'lock', tone: 'warn' },
  unlock: { label: 'Bölimni oçdi', icon: 'lock', tone: 'warn' },
  deny: { label: 'Rad etildi', icon: 'alert', tone: 'bad' },
  verify: { label: 'Tekşirdi', icon: 'shield', tone: 'good' },
};
const ENTITY = {
  news: { label: 'Yangilik', icon: 'news', href: (id) => id && `/admin/yangiliklar/${id}` },
  elon: { label: 'E’lon', icon: 'press', href: () => '/admin/arxiv' },
  material: { label: 'Material', icon: 'archive', href: () => '/admin/arxiv' },
  press: { label: 'Matbuot', icon: 'press', href: () => '/admin/matbuot' },
  media: { label: 'Mediateka', icon: 'media', href: () => '/admin/mediateka' },
  page: { label: 'Sahifa', icon: 'pages', href: (id) => id && `/admin/sahifalar/${id}` },
  register: { label: 'Reestr', icon: 'registry', href: () => '/admin/reestrlar' },
  settings: { label: 'Sozlama', icon: 'settings', href: () => '/admin/sozlamalar' },
  appeal: { label: 'Murojaat', icon: 'appeals', href: () => '/admin/murojaatlar' },
  file: { label: 'Fayl', icon: 'files', href: () => '/admin/fayllar' },
  user: { label: 'Foydalanuvçi', icon: 'users', href: () => '/admin/foydalanuvchilar' },
  session: { label: 'Kiriş', icon: 'lock' },
  corruption: { label: 'Antikorrupsiya', icon: 'shield', href: () => '/admin/korrupsiya' },
};
const GROUPS = [
  { value: '', label: 'Hammasi', icon: 'list' },
  { value: 'create,update,delete,restore', label: 'Özgarişlar', icon: 'edit' },
  { value: 'delete', label: 'Öçirişlar', icon: 'trash' },
  { value: 'login,login_failed,password,unlock,deny,verify', label: 'Kiriş va xavfsizlik', icon: 'shield' },
];
const PERIODS = [
  { value: '', label: 'Butun davr' },
  { value: 'today', label: 'Bugun' },
  { value: '7d', label: 'Oxirgi 7 kun' },
  { value: '30d', label: 'Oxirgi 30 kun' },
];
const AVATAR_TONES = ['#0b4ea2', '#0f7a4f', '#7a3fd1', '#c2410c', '#0e7490', '#be185d', '#4d7c0f', '#1e40af'];

const fmtNum = (n) => new Intl.NumberFormat('ru-RU').format(n ?? 0);
const toDate = (v) => new Date(`${String(v).replace(' ', 'T')}Z`);

/** Toshkent bo'yicha sana qismlari */
function tzParts(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map((x) => [x.type, x.value]));
  return { key: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, seconds: p.second, y: +p.year, m: +p.month, d: +p.day };
}

function dayTitle(key, todayKey) {
  const [y, m, d] = key.split('-').map(Number);
  const diff = Math.round((Date.UTC(...todayKey.split('-').map((n, i) => (i === 1 ? n - 1 : +n))) - Date.UTC(y, m - 1, d)) / 86400000);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const date = `${d}-${MONTHS[m - 1]}${y !== +todayKey.slice(0, 4) ? ` ${y}` : ''}`;
  if (diff === 0) return { main: 'Bugun', sub: `${date}, ${weekday}` };
  if (diff === 1) return { main: 'Keça', sub: `${date}, ${weekday}` };
  return { main: date, sub: weekday };
}

function relative(d, now) {
  const s = Math.max(0, Math.round((now - d) / 1000));
  if (s < 45) return 'hozirgina';
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} daqiqa oldin`;
  if (s < 86400) return `${Math.round(s / 3600)} soat oldin`;
  const days = Math.round(s / 86400);
  if (days < 30) return `${days} kun oldin`;
  return days < 365 ? `${Math.round(days / 30)} oy oldin` : `${Math.round(days / 365)} yil oldin`;
}

/** "Tizimga kirdi, IP ::1" -> { text: "Tizimga kirdi", ip: "::1" } */
function splitIp(summary) {
  const m = String(summary ?? '').match(/^(.*?)(?:,\s*)?IP\s+(\S+)\s*$/);
  return m ? { text: m[1].trim(), ip: m[2] } : { text: summary ?? '', ip: null };
}

const initials = (name) => (name ? name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() : '?');
function avatarTone(name) {
  let h = 0;
  for (const c of name ?? '') h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

/** Ketma-ket bir xil yozuvlar (masalan, bir necha marta kirish) bitta qatorga yig'iladi */
function buildDays(items) {
  const days = [];
  for (const raw of items) {
    const date = toDate(raw.created_at);
    const p = tzParts(date);
    const { text, ip } = splitIp(raw.summary);
    const l = { ...raw, date, time: p.time, seconds: p.seconds, day: p.key, text, ip };
    let day = days.at(-1);
    if (!day || day.key !== p.key) { day = { key: p.key, entries: [], count: 0 }; days.push(day); }
    day.count += 1;
    const prev = day.entries.at(-1);
    const same = prev && prev.user_name === l.user_name && prev.action === l.action && prev.entity === l.entity && prev.text === l.text && prev.ip === l.ip;
    if (same && ['login', 'login_failed'].includes(l.action)) prev.repeats.push(l);
    else day.entries.push({ ...l, repeats: [] });
  }
  return days;
}

function pageWindow(page, pages) {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  return shown.flatMap((p, i) => (i && p - shown[i - 1] > 1 ? [`gap-${p}`, p] : [p]));
}

/* ---------- Ko'rsatkichlar ---------- */
function Kpi({ icon, tone, label, value, sub, active, onClick, pulse }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag type={onClick ? 'button' : undefined} className={`al-kpi al-kpi--${tone}${active ? ' is-active' : ''}${onClick ? ' is-click' : ''}`} onClick={onClick} aria-pressed={onClick ? !!active : undefined}>
      <span className="al-kpi__head">
        <span className="al-kpi__ic">{pulse && <i className="al-kpi__pulse" />}<Icon name={icon} /></span>{label}
      </span>
      <b className="al-kpi__value">{fmtNum(value)}</b>
      <small className="al-kpi__sub">{sub}</small>
    </Tag>
  );
}

function Trend({ trend, today }) {
  const max = Math.max(1, ...trend.map((t) => t.n));
  const total = trend.reduce((s, t) => s + t.n, 0);
  const label = (iso) => `${+iso.slice(8)}-${MONTHS[+iso.slice(5, 7) - 1].slice(0, 3)}`;
  return (
    <div className="al-trend">
      <div className="al-trend__text">
        <span className="al-trend__title">Faollik, 14 kun</span>
        <b>{fmtNum(total)}</b>
        <small>Bugun {fmtNum(today)} ta amal</small>
      </div>
      <div className="al-trend__plot">
        <div className="al-trend__bars">
          {trend.map((t) => (
            <span key={t.d} className="al-trend__col" data-tip={`${label(t.d)}: ${t.n} ta`}>
              <i className={t.n ? '' : 'is-zero'} style={t.n ? { height: `${Math.max(6, (t.n / max) * 100)}%` } : undefined} />
            </span>
          ))}
        </div>
        <div className="al-trend__axis"><span>{label(trend[0].d)}</span><span>Bugun</span></div>
      </div>
    </div>
  );
}

/* ---------- Bitta yozuv ---------- */
function Entry({ e, now, open, onToggle, onUser, onEntity, last }) {
  const act = ACTION[e.action] ?? { label: e.action, icon: 'dot', tone: 'muted' };
  const ent = ENTITY[e.entity] ?? { label: e.entity, icon: 'dot' };
  const href = e.action !== 'delete' && ent.href?.(e.entity_id);
  const times = [e, ...e.repeats];
  return (
    <li className={`al-entry al-entry--${act.tone}${open ? ' is-open' : ''}${last ? ' is-last' : ''}`}>
      <span className="al-entry__time" title={fmtDateTime(e.created_at)}>{e.time}</span>
      <span className="al-entry__node" aria-hidden="true"><Icon name={act.icon} /></span>
      <div className="al-entry__card">
        <button type="button" className="al-entry__main" onClick={onToggle} aria-expanded={open}>
          <span className="al-entry__line">
            {e.user_name
              ? <span className="al-avatar" style={{ '--av': avatarTone(e.user_name) }}>{initials(e.user_name)}</span>
              : <span className="al-avatar al-avatar--sys"><Icon name={e.action === 'login_failed' ? 'alert' : 'settings'} /></span>}
            <b className="al-entry__user">{e.user_name ?? (e.action === 'login_failed' ? 'Noma’lum' : 'Tizim')}</b>
            <span className={`al-verb al-verb--${act.tone}`}>{act.label}</span>
            <span className="al-entity"><Icon name={ent.icon} />{ent.label}</span>
            {e.repeats.length > 0 && <span className="al-repeat" title="Ketma-ket takrorlangan">×{e.repeats.length + 1}</span>}
            <span className="al-entry__ago">{relative(e.date, now)}</span>
            <Icon name="chevron" className="al-entry__caret" />
          </span>
          {(e.text || e.ip) && (
            <span className="al-entry__text">
              {e.text && <span>{e.text}</span>}
              {e.ip && <code className="al-ip"><Icon name="globe" />{e.ip === '::1' || e.ip === '127.0.0.1' ? 'localhost' : e.ip}</code>}
            </span>
          )}
        </button>
        {open && (
          <div className="al-detail">
            <dl>
              <div><dt>Aniq vaqt</dt><dd>{fmtDateTime(e.created_at)}:{e.seconds}</dd></div>
              <div><dt>Bölim</dt><dd><Icon name={ent.icon} />{ent.label}</dd></div>
              {e.entity_id && <div><dt>Obyekt ID</dt><dd><code>{e.entity_id}</code></dd></div>}
              <div><dt>Yozuv №</dt><dd><code>#{e.id}</code></dd></div>
            </dl>
            {e.repeats.length > 0 && (
              <div className="al-detail__times">
                <span>Barça vaqtlar:</span>
                {times.map((t) => <em key={t.id}>{t.time}</em>)}
              </div>
            )}
            <div className="al-detail__actions">
              {e.user_name && <button type="button" className="al-link" onClick={() => onUser(e.user_name)}><Icon name="user" />Faqat {e.user_name} amallari</button>}
              <button type="button" className="al-link" onClick={() => onEntity(e.entity)}><Icon name={ent.icon} />Faqat “{ent.label}” bölimi</button>
              {href && <Link className="al-link al-link--primary" href={href}>Oçiş<Icon name="arrowNE" /></Link>}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

function Skeleton() {
  return (
    <div className="al-day" aria-hidden="true">
      <div className="al-day__head"><span className="al-ghost" style={{ width: 160, height: 18 }} /></div>
      <ul className="al-list">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className="al-entry al-entry--ghost">
            <span className="al-entry__time"><span className="al-ghost" style={{ width: 38, height: 12 }} /></span>
            <span className="al-entry__node" />
            <div className="al-entry__card"><span className="al-ghost" style={{ width: `${55 + ((i * 17) % 35)}%`, height: 14 }} /><span className="al-ghost" style={{ width: '35%', height: 12, marginTop: 10 }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AuditPage() {
  const [q, setQ] = useState('');
  const [entity, setEntity] = useState('');
  const [group, setGroup] = useState('');
  const [user, setUser] = useState('');
  const [period, setPeriod] = useState('');
  const [hideLogins, setHideLogins] = useState(false);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const dq = useDebounced(q);

  const params = new URLSearchParams({
    page, size: SIZE, ...(dq && { q: dq }), ...(entity && { entity }), ...(group && { action: group }),
    ...(user && { user }), ...(period && { period }), ...(hideLogins && { hide_logins: '1' }),
  });
  const { data, loading, error, reload } = useLoad(`/audit?${params}`);
  const { data: s, reload: reloadStats } = useLoad('/audit?stats=1&size=1');
  const stats = s?.stats;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const days = useMemo(() => buildDays(data?.items ?? []), [data]);
  const todayKey = tzParts(new Date(now)).key;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / SIZE));

  const set = (fn) => (v) => { fn(v); setPage(1); setOpen(null); };
  const setters = { q: set(setQ), entity: set(setEntity), group: set(setGroup), user: set(setUser), period: set(setPeriod), hide: set(setHideLogins) };
  const chips = [
    dq && { key: 'q', label: `“${dq}”`, clear: () => setters.q('') },
    user && { key: 'u', label: user, icon: 'user', clear: () => setters.user('') },
    entity && { key: 'e', label: ENTITY[entity]?.label ?? entity, icon: ENTITY[entity]?.icon, clear: () => setters.entity('') },
    period && { key: 'p', label: PERIODS.find((p) => p.value === period)?.label, icon: 'calendar', clear: () => setters.period('') },
  ].filter(Boolean);
  const resetAll = () => { setQ(''); setEntity(''); setGroup(''); setUser(''); setPeriod(''); setHideLogins(false); setPage(1); setOpen(null); };
  const refresh = () => { reload(); reloadStats(); setNow(Date.now()); };
  const pickGroup = (v) => setters.group(group === v ? '' : v);

  const from = data?.total ? (page - 1) * SIZE + 1 : 0;
  const to = Math.min(page * SIZE, data?.total ?? 0);

  return (
    <div className="al">
      <PageHead title="Amallar jurnali" desc="Kim, qaçon va nimani özgartirgani: har bir amal şu yerda qayd etiladi">
        <button type="button" className="a-btn a-btn--ghost" onClick={refresh} disabled={loading}>
          <Icon name={loading ? 'spin' : 'restore'} spin={loading} />Yangilaş
        </button>
      </PageHead>

      <div className="al-overview">
        {stats ? (
          <>
            <Kpi icon="clock" tone="blue" label="Bugungi amallar" value={stats.today} sub="Toşkent vaqti böyiça"
              active={period === 'today' && !group} onClick={() => { setters.group(''); setters.period(period === 'today' ? '' : 'today'); }} />
            <Kpi icon="users" tone="violet" label="Faol foydalanuvçilar" value={stats.users24h} sub="Oxirgi 24 soatda" />
            <Kpi icon="edit" tone="good" label="Kontent özgarişlari" value={stats.changes7d}
              sub={stats.deletes7d ? `7 kunda, şundan ${stats.deletes7d} ta öçiriş` : 'Oxirgi 7 kunda'}
              active={group === GROUPS[1].value} onClick={() => pickGroup(GROUPS[1].value)} />
            <Kpi icon={stats.failed24h ? 'alert' : 'shield'} tone={stats.failed24h ? 'bad' : 'good'} pulse={stats.failed24h > 0}
              label="Muvaffaqiyatsiz kiriş" value={stats.failed24h}
              sub={stats.failed24h ? 'Oxirgi 24 soatda — tekşiring' : 'Oxirgi 24 soatda hammasi joyida'}
              active={group === 'login_failed'} onClick={() => pickGroup('login_failed')} />
            <Trend trend={stats.trend} today={stats.today} />
          </>
        ) : Array.from({ length: 5 }, (_, i) => <div key={i} className={`al-kpi al-kpi--ghost${i === 4 ? ' al-trend' : ''}`} />)}
      </div>

      <section className="al-panel">
        <div className="al-toolbar">
          <div className="al-seg" role="tablist" aria-label="Amal turi">
            {GROUPS.map((g) => (
              <button key={g.value || 'all'} type="button" role="tab" aria-selected={group === g.value} className={group === g.value ? 'is-active' : ''} onClick={() => setters.group(g.value)}>
                <Icon name={g.icon} />{g.label}
              </button>
            ))}
          </div>
          <label className="al-switch">
            <input type="checkbox" checked={hideLogins} onChange={(e) => setters.hide(e.target.checked)} />
            <span className="al-switch__track" aria-hidden="true"><i /></span>
            Kirişlarni yaşiriş
          </label>
        </div>
        <div className="al-toolbar al-toolbar--filters">
          <label className="al-search">
            <Icon name="search" />
            <input type="search" value={q} onChange={(e) => setters.q(e.target.value)} placeholder="Foydalanuvçi, sarlavha yoki IP böyiça qidiriş" aria-label="Qidiriş" />
            {q && <button type="button" onClick={() => setters.q('')} aria-label="Tozalaş"><Icon name="close" /></button>}
          </label>
          <span className="al-select">
            <select value={entity} onChange={(e) => setters.entity(e.target.value)} aria-label="Bölim">
              <option value="">Barça bölimlar</option>
              {Object.entries(ENTITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <Icon name="chevron" />
          </span>
          <span className="al-select">
            <select value={user} onChange={(e) => setters.user(e.target.value)} aria-label="Foydalanuvçi">
              <option value="">Barça foydalanuvçilar</option>
              {stats?.users.map((u) => <option key={u.name} value={u.name}>{u.name} ({u.n})</option>)}
            </select>
            <Icon name="chevron" />
          </span>
          <span className="al-select">
            <select value={period} onChange={(e) => setters.period(e.target.value)} aria-label="Davr">
              {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
            <Icon name="chevron" />
          </span>
        </div>
        {(chips.length > 0 || group || hideLogins) && (
          <div className="al-chips">
            <span>{data ? <><b>{fmtNum(data.total)}</b> ta yozuv topildi</> : 'Qidirilmoqda…'}</span>
            {chips.map((c) => (
              <button key={c.key} type="button" className="al-chip" onClick={c.clear} title="Filtrni olib taşlaş">
                {c.icon && <Icon name={c.icon} />}{c.label}<Icon name="close" />
              </button>
            ))}
            <button type="button" className="al-chips__reset" onClick={resetAll}>Hammasini tozalaş</button>
          </div>
        )}

        <div className={`al-body${loading && data ? ' is-loading' : ''}`}>
          {error ? (
            <div className="al-empty al-empty--err">
              <span className="al-empty__ic"><Icon name="alert" /></span>
              <b>Jurnalni yuklab bölmadi</b><p>{error}</p>
              <button type="button" className="a-btn a-btn--ghost" onClick={reload}>Qayta uriniş</button>
            </div>
          ) : !data ? <Skeleton /> : !data.items.length ? (
            <div className="al-empty">
              <span className="al-empty__ic"><Icon name="audit" /></span>
              <b>Heç narsa topilmadi</b>
              <p>Tanlangan filtrlarga mos amal yöq. Filtrlarni yumşatib köring.</p>
              <button type="button" className="a-btn a-btn--ghost" onClick={resetAll}>Filtrlarni tozalaş</button>
            </div>
          ) : days.map((day) => {
            const t = dayTitle(day.key, todayKey);
            return (
              <div key={day.key} className="al-day">
                <div className="al-day__head">
                  <span className="al-day__cal"><Icon name="calendar" /></span>
                  <b>{t.main}</b><span>{t.sub}</span>
                  <em>{day.count} ta amal</em>
                </div>
                <ul className="al-list">
                  {day.entries.map((e, i) => (
                    <Entry
                      key={e.id} e={e} now={now} last={i === day.entries.length - 1}
                      open={open === e.id} onToggle={() => setOpen(open === e.id ? null : e.id)}
                      onUser={setters.user} onEntity={setters.entity}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {data?.total > 0 && (
          <footer className="al-foot">
            <span>{fmtNum(from)}–{fmtNum(to)} / <b>{fmtNum(data.total)}</b></span>
            {pages > 1 && (
              <nav className="al-pager" aria-label="Sahifalar">
                <button type="button" disabled={page <= 1} onClick={() => { setPage(page - 1); setOpen(null); }} aria-label="Oldingi"><Icon name="left" /></button>
                {pageWindow(page, pages).map((p) => (typeof p === 'string'
                  ? <span key={p} className="al-pager__gap">…</span>
                  : <button key={p} type="button" className={p === page ? 'is-active' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => { setPage(p); setOpen(null); }}>{p}</button>))}
                <button type="button" disabled={page >= pages} onClick={() => { setPage(page + 1); setOpen(null); }} aria-label="Keyingi"><Icon name="right" /></button>
              </nav>
            )}
          </footer>
        )}
      </section>
    </div>
  );
}
