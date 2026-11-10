'use client';

import { useCallback, useEffect, useState } from 'react';
import { History, Mail, MailCheck, MailX, Newspaper, Send, Server, UserCheck, Users } from 'lucide-react';
import { Icon, LoadState, PageHead, Pagination, SearchBox, Tabs, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtDate, fmtDateTime } from '@/lib/format';
import './pochta.css';

const IC = { size: '1.15em', strokeWidth: 1.8, 'aria-hidden': true };

const SECURITY = [
  { value: 'ssl', label: 'SSL/TLS · 465', port: 465 },
  { value: 'starttls', label: 'STARTTLS · 587', port: 587 },
  { value: 'none', label: 'Şifrlaşsiz · 25', port: 25 },
];

const STEPS = [
  { t: 'Poçta qutisi oling', d: 'Masalan news@oak.uz. IT bölimidan SMTP server manzili, port, login va parolni söraysiz' },
  { t: 'Sozlamalarni kiriting', d: 'Saqlaşda server bilan ulaniş darhol tekşiriladi. Parol şifrlangan holda saqlanadi' },
  { t: 'Sinov xati yuboring', d: 'Öz manzilingizga yuborib, xat “Spam”ga tuşmaganini tekşiring' },
  { t: 'Obunani yoqing', d: 'Saytda obuna formasi paydo böladi, yangi yangiliklar obunaçilarga ketadi' },
];

const STATUS = {
  active: { label: 'Faol', cls: 'good' },
  pending: { label: 'Tasdiqlanmagan', cls: 'warn' },
  unsubscribed: { label: 'Çiqib ketgan', cls: 'muted' },
};
const CAMPAIGN = {
  sending: { label: 'Yuborilmoqda', cls: 'info' },
  done: { label: 'Yuborildi', cls: 'good' },
  stopped: { label: 'Töxtatilgan', cls: 'muted' },
};
const LANG = { uz: 'Özbekça', uzc: 'Ўзбекча', ru: 'Русский', en: 'English' };

function Switch({ checked, onChange, label, disabled }) {
  return (
    <label className={`ml-switch${disabled ? ' is-disabled' : ''}`}>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span aria-hidden="true" />
    </label>
  );
}

const toForm = (c) => ({
  host: c.host, port: String(c.port), security: c.security, username: c.username, password: '', clearPassword: false,
  fromName: c.fromName, fromEmail: c.fromEmail, perMinute: String(c.perMinute), enabled: c.enabled, autoSend: c.autoSend,
});

/* ---------- SMTP sozlamalari ---------- */
function ConfigForm({ config, siteUrl, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState(() => toForm(config));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [shown, setShown] = useState(false);
  const set = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: false })); };
  const input = (k) => (e) => set(k)(e.target.value);

  const pickSecurity = (value) => {
    const prev = SECURITY.find((s) => s.value === form.security);
    const next = SECURITY.find((s) => s.value === value);
    // Port standart qiymatda bo'lsa, himoya turiga mos portga o'tadi
    setForm((f) => ({ ...f, security: value, port: !f.port || f.port === String(prev?.port) ? String(next.port) : f.port }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setResult(null);
    try {
      const body = { ...form, port: Number(form.port), perMinute: Number(form.perMinute) };
      const data = await api('/mail', { method: 'PUT', body });
      setForm(toForm(data.config));
      setResult(data.verify);
      onSaved(data);
      toast(data.verify?.ok === false ? 'Saqlandi, lekin serverga ulanib bölmadi' : 'Sozlamalar saqlandi', data.verify?.ok === false ? 'err' : 'ok');
    } catch (err) {
      setErrors(err.fields ?? {});
      setResult({ ok: false, error: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="ml-card" onSubmit={submit} noValidate>
      <header className="ml-card__head">
        <h2><Server {...IC} />SMTP server</h2>
        <small>Xatlar şu poçta qutisi orqali yuboriladi</small>
      </header>

      <div className="ml-toggles">
        <div className={`ml-toggle${form.enabled ? ' is-on' : ''}`}>
          <MailCheck {...IC} />
          <div><b>Obuna yoqilgan</b><small>Saytda obuna formasi körinadi va xatlar yuboriladi</small></div>
          <Switch checked={form.enabled} onChange={set('enabled')} label="Obuna yoqilgan" />
        </div>
        <div className={`ml-toggle${form.autoSend ? ' is-on' : ''}`}>
          <Newspaper {...IC} />
          <div><b>Avtomatik yuboriş</b><small>Yangi yangilik yoki e’lon çop etilgaç 5 daqiqadan söng obunaçilarga ketadi. Yoqilişidan oldingilari yuborilmaydi</small></div>
          <Switch checked={form.autoSend} onChange={set('autoSend')} label="Avtomatik yuboriş" />
        </div>
      </div>

      <div className="ml-grid">
        <div className={`a-field ml-span2${errors.host ? ' is-invalid' : ''}`}>
          <label htmlFor="ml-host">Server manzili (host)</label>
          <input id="ml-host" className="a-input ml-mono" value={form.host} onChange={input('host')} placeholder="mail.oak.uz" autoComplete="off" spellCheck={false} aria-invalid={errors.host || undefined} />
        </div>
        <div className={`a-field${errors.port ? ' is-invalid' : ''}`}>
          <label htmlFor="ml-port">Port</label>
          <input id="ml-port" className="a-input ml-mono" inputMode="numeric" value={form.port} onChange={(e) => set('port')(e.target.value.replace(/\D/g, '').slice(0, 5))} aria-invalid={errors.port || undefined} />
        </div>
        <div className="a-field">
          <label htmlFor="ml-sec">Himoya</label>
          <select id="ml-sec" className="a-input" value={form.security} onChange={(e) => pickSecurity(e.target.value)}>
            {SECURITY.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div className="a-field ml-span2">
          <label htmlFor="ml-user">Login</label>
          <input id="ml-user" className="a-input ml-mono" value={form.username} onChange={input('username')} placeholder="news@oak.uz" autoComplete="off" spellCheck={false} />
          <small>Odatda poçta qutisining töliq manzili</small>
        </div>
        <div className={`a-field ml-span2${errors.password ? ' is-invalid' : ''}`}>
          <label htmlFor="ml-pass">Parol</label>
          <span className="a-inputic">
            <input
              id="ml-pass" className="a-input ml-mono" type={shown ? 'text' : 'password'} value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value, clearPassword: false }))}
              placeholder={config.hasPassword && !form.clearPassword ? '•••••••• saqlangan' : ''} autoComplete="new-password"
            />
            <button type="button" className="a-inputic__toggle" onClick={() => setShown((s) => !s)} aria-label={shown ? 'Yaşiriş' : 'Körsatiş'}>
              <Icon name={shown ? 'eyeOff' : 'eye'} />
            </button>
          </span>
          <small>
            {config.hasPassword ? 'Özgartirmaslik uçun böş qoldiring. ' : ''}Gmail va Yandex’da oddiy parol emas, “ilova paroli” kerak.
            {config.hasPassword && !form.clearPassword && (
              <> <button type="button" className="ml-linkbtn" onClick={() => setForm((f) => ({ ...f, password: '', clearPassword: true }))}>Saqlangan parolni öçiriş</button></>
            )}
          </small>
        </div>
        <div className="a-field ml-span2">
          <label htmlFor="ml-fname">Jönatuvçi nomi</label>
          <input id="ml-fname" className="a-input" value={form.fromName} onChange={input('fromName')} placeholder="Oliy attestatsiya komissiyasi" maxLength={120} />
        </div>
        <div className={`a-field ml-span2${errors.fromEmail ? ' is-invalid' : ''}`}>
          <label htmlFor="ml-from">Jönatuvçi e-mail</label>
          <input id="ml-from" className="a-input ml-mono" type="email" value={form.fromEmail} onChange={input('fromEmail')} placeholder="news@oak.uz" aria-invalid={errors.fromEmail || undefined} />
          <small>Login bilan bir xil bölgani ma’qul, aks holda server rad etişi mumkin</small>
        </div>
        <div className={`a-field${errors.perMinute ? ' is-invalid' : ''}`}>
          <label htmlFor="ml-rate">Daqiqasiga xat</label>
          <input id="ml-rate" className="a-input ml-mono" inputMode="numeric" value={form.perMinute} onChange={(e) => set('perMinute')(e.target.value.replace(/\D/g, '').slice(0, 3))} aria-invalid={errors.perMinute || undefined} />
          <small>Poçta serveri limitidan oşmasin</small>
        </div>
      </div>

      {form.security === 'none' && (
        <p className="ml-note ml-note--warn"><Icon name="alert" />Şifrlaşsiz ulanişda parol tarmoqda oçiq ketadi. Faqat server bilan bir tarmoqdagi poçta relay uçun işlating.</p>
      )}
      {!siteUrl && (
        <p className="ml-note ml-note--bad"><Icon name="alert" />Serverda SITE_URL berilmagan: xatlardagi havolalar işlamaydi. backend/.env.local ga SITE_URL=https://oak.uz yozing.</p>
      )}
      {result && (
        <p className={`ml-note ${result.ok ? 'ml-note--good' : 'ml-note--bad'}`} role="status">
          <Icon name={result.ok ? 'done' : 'alert'} />
          {result.ok ? 'Serverga ulaniş va login muvaffaqiyatli' : result.error}
        </p>
      )}

      <footer className="ml-card__foot">
        {config.updatedAt && <small suppressHydrationWarning>Oxirgi özgariş: {fmtDateTime(config.updatedAt)}{config.updatedBy ? ` · ${config.updatedBy}` : ''}</small>}
        <button type="submit" className="a-btn" disabled={saving}>
          <Icon name={saving ? 'spin' : 'check'} spin={saving} />{saving ? 'Saqlanmoqda va tekşirilmoqda…' : 'Saqlaş va tekşiriş'}
        </button>
      </footer>
    </form>
  );
}

/* ---------- Sinov xati ---------- */
function TestMail({ config }) {
  const { toast } = useFeedback();
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/mail/test', { method: 'POST', body: { to } });
      toast(`Sinov xati yuborildi: ${to}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="ml-card" onSubmit={send} noValidate>
      <header className="ml-card__head">
        <h2><Send {...IC} />Sinov xati</h2>
        <small>Saqlangan sozlamalar bilan yuboriladi</small>
      </header>
      <div className="ml-inline">
        <input className="a-input" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="sizning@manzilingiz.uz" aria-label="Qabul qiluvçi e-mail" />
        <button type="submit" className="a-btn a-btn--ghost" disabled={busy || !to || !config.configured}>
          <Icon name={busy ? 'spin' : 'send'} spin={busy} />Yuboriş
        </button>
      </div>
      {!config.configured && <small className="ml-muted">Avval server manzili va jönatuvçi e-mailni saqlang</small>}
      {error && <p className="ml-note ml-note--bad" role="alert"><Icon name="alert" />{error}</p>}
    </form>
  );
}

/* ---------- Yangilik yuborish ---------- */
function SendNews({ unsent, counts, ready, onSent }) {
  const { toast, confirm } = useFeedback();
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 10 ? [...p, id] : p));

  const send = async () => {
    const ok = await confirm({
      title: 'Obunaçilarga yuboriş',
      text: `${picked.length} ta yangilik bitta xatda ${counts.active} ta faol obunaçiga yuboriladi. Yuborilgan yangilik qayta yuborilmaydi.`,
      action: 'Yuboriş',
    });
    if (!ok) return;
    setBusy(true);
    try {
      const data = await api('/mail/campaigns', { method: 'POST', body: { newsIds: picked } });
      setPicked([]);
      onSent(data);
      toast('Yuboriş boşlandi');
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ml-card">
      <header className="ml-card__head">
        <h2><Newspaper {...IC} />Qölda yuboriş</h2>
        <small>Hali yuborilmagan yangiliklar. Bir xatga 10 tagaça</small>
      </header>
      {unsent.length ? (
        <ul className="ml-news">
          {unsent.map((n) => (
            <li key={n.id}>
              <label className={picked.includes(n.id) ? 'is-on' : ''}>
                <input type="checkbox" checked={picked.includes(n.id)} onChange={() => toggle(n.id)} />
                <span className="ml-news__main"><b>{n.title}</b><small>{n.type === 'elon' ? 'E’lon' : 'Yangilik'} · {fmtDate(n.date)}</small></span>
              </label>
            </li>
          ))}
        </ul>
      ) : <p className="ml-muted">Barça çop etilgan yangiliklar yuborilgan</p>}
      <footer className="ml-card__foot">
        <small>{ready ? `${counts.active} ta faol obunaçi` : 'Avval obunani yoqing va sozlamalarni saqlang'}</small>
        <button type="button" className="a-btn" disabled={!ready || !picked.length || !counts.active || busy} onClick={send}>
          <Icon name={busy ? 'spin' : 'send'} spin={busy} />Tanlanganlarni yuboriş{picked.length ? ` (${picked.length})` : ''}
        </button>
      </footer>
    </section>
  );
}

/* ---------- Yuborishlar tarixi ---------- */
function Campaigns({ campaigns, onChange }) {
  const { toast, confirm } = useFeedback();
  const stop = async (c) => {
    const ok = await confirm({ title: 'Yuborişni töxtatiş', text: `Hali ketmagan ${c.waiting} ta xat yuborilmaydi. Bu yangilikni qayta yuborib bölmaydi.`, action: 'Töxtatiş', danger: true });
    if (!ok) return;
    try {
      const data = await api(`/mail/campaigns/${c.id}`, { method: 'DELETE' });
      onChange(data.campaigns);
      toast('Töxtatildi');
    } catch (err) { toast(err.message, 'err'); }
  };
  return (
    <section className="ml-card ml-card--flush">
      <header className="ml-card__head">
        <h2><History {...IC} />Yuborişlar tarixi</h2>
        <small>Oxirgi 20 ta</small>
      </header>
      {campaigns.length ? (
        <div className="a-tablewrap">
          <table className="a-table ml-table">
            <thead><tr><th>Xat</th><th>Holat</th><th>Yuborildi</th><th>Sana</th><th aria-label="Amallar" /></tr></thead>
            <tbody>
              {campaigns.map((c) => {
                const st = CAMPAIGN[c.status];
                const pct = c.total ? Math.round(((c.sent + c.failed) / c.total) * 100) : 100;
                return (
                  <tr key={c.id}>
                    <td className="ml-table__subj">
                      <b title={c.subject}>{c.subject}</b>
                      <small>{c.auto ? 'Avtomatik' : c.createdBy ?? '—'}</small>
                      {c.lastError && c.failed > 0 && <small className="ml-bad" title={c.lastError}>{c.lastError}</small>}
                    </td>
                    <td><span className={`a-badge a-badge--${st.cls}`}>{st.label}</span></td>
                    <td className="ml-table__prog">
                      <span>{c.sent}/{c.total}{c.failed ? <em className="ml-bad"> · {c.failed} xato</em> : null}</span>
                      <span className="ml-bar" role="img" aria-label={`${pct}%`}><i style={{ width: `${pct}%` }} /></span>
                    </td>
                    <td suppressHydrationWarning>{fmtDateTime(c.createdAt)}</td>
                    <td>{c.status === 'sending' && <button type="button" className="a-btn a-btn--dangerghost ml-sm" onClick={() => stop(c)}>Töxtatiş</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <p className="ml-muted ml-pad">Hali yuboriş bölmagan</p>}
    </section>
  );
}

/* ---------- Obunachilar ---------- */
function Subscribers({ counts, onCounts }) {
  const { toast, confirm } = useFeedback();
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounced(query.trim());
  const qs = new URLSearchParams({ ...(status && { status }), ...(q && { q }), page: String(page) }).toString();
  const { data, error, loading, reload } = useLoad(`/mail/subscribers?${qs}`);
  useEffect(() => { setPage(1); }, [status, q]);

  const remove = async (s) => {
    const ok = await confirm({ title: 'Obunaçini öçiriş', text: `${s.email} bazadan butunlay öçiriladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/mail/subscribers/${s.id}`, { method: 'DELETE' });
      toast('Öçirildi');
      reload();
    } catch (err) { toast(err.message, 'err'); }
  };
  useEffect(() => { if (data?.counts) onCounts(data.counts); }, [data, onCounts]);

  const exportQs = new URLSearchParams({ ...(status && { status }), ...(q && { q }) }).toString();
  return (
    <section className="ml-card ml-card--flush">
      <header className="ml-card__head ml-card__head--row">
        <div><h2><Users {...IC} />Obunaçilar</h2><small>Tasdiqlanmagan manzillar 7 kundan keyin avtomatik öçadi</small></div>
        <a className="a-btn a-btn--ghost ml-sm" href={`/api/admin/mail/subscribers/export${exportQs ? `?${exportQs}` : ''}`}><Icon name="download" />CSV</a>
      </header>
      <div className="ml-filters">
        <Tabs
          label="Holat"
          value={status}
          onChange={setStatus}
          tabs={[
            { value: '', label: 'Barçasi', count: counts.active + counts.pending + counts.unsubscribed },
            { value: 'active', label: 'Faol', count: counts.active },
            { value: 'pending', label: 'Tasdiqlanmagan', count: counts.pending },
            { value: 'unsubscribed', label: 'Çiqib ketgan', count: counts.unsubscribed },
          ]}
        />
        <SearchBox value={query} onChange={setQuery} placeholder="E-mail böyiça qidiriş" />
      </div>
      <LoadState loading={loading} error={error} empty={!data?.items?.length} emptyText={q || status ? 'Heç narsa topilmadi' : 'Hali obunaçi yöq'} onRetry={reload}>
        <div className="a-tablewrap">
          <table className="a-table ml-table">
            <thead><tr><th>E-mail</th><th>Holat</th><th>Til</th><th>Yozilgan</th><th aria-label="Amallar" /></tr></thead>
            <tbody>
              {data?.items?.map((s) => (
                <tr key={s.id}>
                  <td className="ml-mono">{s.email}</td>
                  <td><span className={`a-badge a-badge--${STATUS[s.status].cls}`}>{STATUS[s.status].label}</span></td>
                  <td>{LANG[s.lang] ?? s.lang}</td>
                  <td suppressHydrationWarning title={s.confirmedAt ? `Tasdiqlangan: ${fmtDateTime(s.confirmedAt)}` : undefined}>{fmtDateTime(s.createdAt)}</td>
                  <td><button type="button" className="a-iconbtn" onClick={() => remove(s)} aria-label={`${s.email} ni öçiriş`} title="Öçiriş"><Icon name="trash" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ml-pad"><Pagination page={page} size={data?.size ?? 25} total={data?.total ?? 0} onChange={setPage} /></div>
      </LoadState>
    </section>
  );
}

/* ---------- Sahifa ---------- */
export default function MailSettingsPage() {
  const { data, error, loading, reload } = useLoad('/mail');
  const [state, setState] = useState(null);
  const cur = state ?? data;
  const merge = (patch) => setState((s) => ({ ...(s ?? data), ...patch }));

  // Yuborish davom etayotganda tarix har 5 soniyada yangilanadi
  const sending = cur?.campaigns?.some((c) => c.status === 'sending');
  useEffect(() => {
    if (!sending) return undefined;
    const t = setInterval(() => api('/mail').then((d) => merge({ campaigns: d.campaigns, counts: d.counts })).catch(() => {}), 5000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sending]);

  // Obunachilar ro'yxati yangi sonlarni bersa, yuqoridagi ko'rsatkichlar ham yangilanadi
  const onCounts = useCallback((counts) => setState((s) => {
    const base = s ?? data;
    if (!base || JSON.stringify(base.counts) === JSON.stringify(counts)) return s;
    return { ...base, counts };
  }), [data]);

  const c = cur?.config;
  const ready = Boolean(c?.enabled && c?.configured && cur?.siteUrl);
  let badge = { cls: 'muted', text: 'Öçirilgan' };
  if (c?.lastError) badge = { cls: 'bad', text: 'Xatolik bor' };
  else if (ready) badge = { cls: 'good', text: 'Işlamoqda' };

  return (
    <>
      <PageHead title="E-poçta va obuna" desc="Saytdagi “Yangiliklarga obuna” formasi va obunaçilarga xat yuboriş" back={{ href: '/admin/sozlamalar', label: 'Sayt sozlamalari' }} />

      <ol className="ml-steps">
        {STEPS.map((s, i) => <li key={s.t}><span>{i + 1}</span><b>{s.t}</b><small>{s.d}</small></li>)}
      </ol>

      <LoadState loading={loading} error={error} empty={!cur} onRetry={reload}>
        {cur && (
          <>
            <div className="ml-kpis">
              <div className="ml-kpi"><span className={`a-badge a-badge--${badge.cls}`}>{badge.text}</span><small>{c.verifiedAt ? `Oxirgi muvaffaqiyatli tekşiruv: ${fmtDateTime(c.verifiedAt)}` : 'Hali tekşirilmagan'}</small></div>
              <div className="ml-kpi"><UserCheck {...IC} /><b>{cur.counts.active}</b><small>Faol obunaçi</small></div>
              <div className="ml-kpi"><Mail {...IC} /><b>{cur.counts.pending}</b><small>Tasdiqlanmagan</small></div>
              <div className="ml-kpi"><MailX {...IC} /><b>{cur.counts.unsubscribed}</b><small>Çiqib ketgan</small></div>
            </div>
            {c.lastError && <p className="ml-note ml-note--bad"><Icon name="alert" />Oxirgi xato: {c.lastError}</p>}

            <div className="ml-layout">
              <ConfigForm config={c} siteUrl={cur.siteUrl} onSaved={(d) => merge(d)} />
              <div className="ml-side">
                <TestMail config={c} />
                <SendNews unsent={cur.unsent} counts={cur.counts} ready={ready} onSent={(d) => merge({ campaigns: d.campaigns, unsent: d.unsent })} />
              </div>
            </div>
            <Campaigns campaigns={cur.campaigns} onChange={(campaigns) => merge({ campaigns })} />
            <Subscribers counts={cur.counts} onCounts={onCounts} />
          </>
        )}
      </LoadState>
    </>
  );
}
