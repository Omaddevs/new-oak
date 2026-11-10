'use client';

import { useState } from 'react';
import { Bot, BellRing, ChartNoAxesColumn, Inbox, KeyRound, LogIn, Plus, Search, Send, ShieldCheck, Sun, Trash2, UserPlus, X } from 'lucide-react';
import { Icon, LoadState, Modal, PageHead, api, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';
import { BOT_FEATURES, BOT_TOKEN, CHAT_ID } from '@/lib/telegram-features';
import './telegram.css';

const IC = { size: '1.15em', strokeWidth: 1.8, 'aria-hidden': true };
const FEATURE_ICON = {
  notify_contact: BellRing, notify_corruption: ShieldCheck, login_alert: LogIn, daily_report: Sun,
  stats: ChartNoAxesColumn, search: Search, appeals: Inbox,
};

function Switch({ checked, onChange, label, disabled }) {
  return (
    <label className={`tg-switch${disabled ? ' is-disabled' : ''}`}>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span aria-hidden="true" />
    </label>
  );
}

function TokenInput({ id, value, onChange, autoFocus }) {
  const [shown, setShown] = useState(false);
  return (
    <span className="a-inputic">
      <input
        id={id}
        className="a-input tg-mono"
        type={shown ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value.trim())}
        placeholder="123456789:AAH…"
        autoComplete="off"
        spellCheck={false}
        autoFocus={autoFocus}
      />
      <button type="button" className="a-inputic__toggle" onClick={() => setShown((s) => !s)} aria-label={shown ? 'Yaşiriş' : 'Körsatiş'}>
        <Icon name={shown ? 'eyeOff' : 'eye'} />
      </button>
    </span>
  );
}

/* ---------- Bot qo'shish ---------- */
function AddBotForm({ onDone, onCancel, inline }) {
  const { toast } = useFeedback();
  const [token, setToken] = useState('');
  const [adminId, setAdminId] = useState('');
  const [adminName, setAdminName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!BOT_TOKEN.test(token)) return setError('Token notöğri körinişda. BotFather bergan tokenni töliq nusxalang.');
    if (adminId && !CHAT_ID.test(adminId)) return setError('Admin ID faqat raqamlardan iborat böladi');
    setSaving(true);
    setError('');
    try {
      const { bot } = await api('/telegram', { method: 'POST', body: { token, adminId, adminName } });
      toast(`@${bot.username} ulandi va işga tuşdi`);
      onDone(bot);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={`tg-addform${inline ? ' is-inline' : ''}`} noValidate>
      <div className="a-field a-field--wide">
        <label htmlFor="tg-token">Bot tokeni <em aria-hidden="true">*</em></label>
        <TokenInput id="tg-token" value={token} onChange={setToken} autoFocus={!inline} />
        <small>Telegram’da <b>@BotFather</b> → /newbot → bergan tokenni şu yerga qöying. Token şifrlangan holda saqlanadi.</small>
      </div>
      <div className="tg-addform__row">
        <div className="a-field">
          <label htmlFor="tg-admin-id">Admin Telegram ID</label>
          <input id="tg-admin-id" className="a-input tg-mono" inputMode="numeric" value={adminId} onChange={(e) => setAdminId(e.target.value.replace(/[^\d-]/g, ''))} placeholder="123456789" />
          <small>Bilmasangiz, keyin qöşasiz: botga /id yuborsangiz, u ID ni aytadi</small>
        </div>
        <div className="a-field">
          <label htmlFor="tg-admin-name">Admin ismi</label>
          <input id="tg-admin-name" className="a-input" value={adminName} onChange={(e) => setAdminName(e.target.value)} placeholder="Masalan: Boş administrator" maxLength={80} />
        </div>
      </div>
      {error && <p className="tg-error" role="alert"><Icon name="alert" />{error}</p>}
      <div className="tg-addform__actions">
        {onCancel && <button type="button" className="a-btn a-btn--ghost" onClick={onCancel}>Bekor qiliş</button>}
        <button type="submit" className="a-btn" disabled={saving || !token}>
          <Icon name={saving ? 'spin' : 'send'} spin={saving} />{saving ? 'Tekşirilmoqda…' : 'Ulaş va işga tuşiriş'}
        </button>
      </div>
    </form>
  );
}

/* ---------- Adminlar ---------- */
function Admins({ bot, onSave }) {
  const [chatId, setChatId] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async (admins) => {
    setBusy(true);
    setError('');
    try {
      await onSave({ admins });
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (e) => {
    e.preventDefault();
    if (!CHAT_ID.test(chatId)) return setError('ID faqat raqamlardan iborat (masalan 123456789)');
    if (bot.admins.some((a) => a.chatId === chatId)) return setError('Bu ID allaqaçon qöşilgan');
    if (await save([...bot.admins, { chatId, name }])) { setChatId(''); setName(''); }
  };

  return (
    <section className="tg-panel">
      <header className="tg-panel__head">
        <h3><ShieldCheck {...IC} />Adminlar <span>{bot.admins.length}</span></h3>
        <small>Bot faqat şu ID egalariga javob beradi va xabar yuboradi</small>
      </header>
      {bot.admins.length ? (
        <ul className="tg-admins">
          {bot.admins.map((a) => (
            <li key={a.chatId}>
              <span className="tg-admins__av" aria-hidden="true">{(a.name || '#').trim().charAt(0).toUpperCase()}</span>
              <span className="tg-admins__main">
                <b>{a.name || 'Ismsiz admin'}</b>
                <code>{a.chatId}</code>
              </span>
              <button type="button" className="a-iconbtn a-iconbtn--danger" disabled={busy}
                onClick={() => save(bot.admins.filter((x) => x.chatId !== a.chatId))} aria-label={`${a.name || a.chatId} ni olib taşlaş`}>
                <X {...IC} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="tg-warnline"><Icon name="alert" />Hali admin yöq — bot heç kimga javob bermaydi va bildirişnoma yubormaydi.</p>
      )}
      <form className="tg-adminadd" onSubmit={add} noValidate>
        <input className="a-input tg-mono" inputMode="numeric" value={chatId} onChange={(e) => setChatId(e.target.value.replace(/[^\d-]/g, ''))} placeholder="Telegram ID" aria-label="Telegram ID" />
        <input className="a-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ismi (ixtiyoriy)" maxLength={80} aria-label="Admin ismi" />
        <button type="submit" className="a-btn a-btn--sm" disabled={busy || !chatId}><UserPlus {...IC} />Qöşiş</button>
      </form>
      {error && <p className="tg-error" role="alert"><Icon name="alert" />{error}</p>}
      <p className="tg-hint">ID ni biliş: admin botga <code>/id</code> yuboradi. Guruh ID si ham qöşilişi mumkin (minus bilan boşlanadi) — unda guruhdagi hamma botdan foydalana oladi.</p>
    </section>
  );
}

/* ---------- Funksiyalar ---------- */
function Features({ bot, onSave }) {
  const { toast } = useFeedback();
  const [pending, setPending] = useState(null);
  const groups = [...new Set(BOT_FEATURES.map((f) => f.group))];

  const toggle = async (key, value) => {
    setPending(key);
    try {
      await onSave({ features: { [key]: value } });
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setPending(null);
    }
  };

  return (
    <section className="tg-panel">
      <header className="tg-panel__head">
        <h3><Bot {...IC} />Funksiyalar</h3>
        <small>Özgariş darhol kuçga kiradi, botni qayta işga tuşiriş şart emas</small>
      </header>
      {groups.map((g) => (
        <div key={g} className="tg-feats">
          <h4>{g}</h4>
          {BOT_FEATURES.filter((f) => f.group === g).map((f) => {
            const Glyph = FEATURE_ICON[f.key] ?? Bot;
            const on = bot.features[f.key];
            return (
              <div key={f.key} className={`tg-feat${on ? ' is-on' : ''}`}>
                <span className="tg-feat__ic"><Glyph {...IC} /></span>
                <span className="tg-feat__text">
                  <b>{f.label}</b>
                  <small>{f.desc}</small>
                </span>
                <Switch checked={on} disabled={pending === f.key} onChange={(v) => toggle(f.key, v)} label={f.label} />
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}

/* ---------- Bot kartasi ---------- */
function statusOf(bot) {
  if (!bot.active) return { tone: 'muted', label: 'Töxtatilgan' };
  if (bot.lastError) return { tone: 'bad', label: 'Xatolik' };
  if (bot.running) return { tone: 'good', label: 'Işlamoqda' };
  return { tone: 'warn', label: 'Işga tuşmoqda…' };
}

function BotCard({ bot, onChange, onRemove }) {
  const { toast, confirm } = useFeedback();
  const [busy, setBusy] = useState('');
  const [tokenOpen, setTokenOpen] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const st = statusOf(bot);

  const patch = async (body) => {
    const { bot: next } = await api(`/telegram/${bot.id}`, { method: 'PATCH', body });
    onChange(next);
    return next;
  };

  const setActive = async (active) => {
    setBusy('active');
    try {
      await patch({ active });
      toast(active ? 'Bot işga tuşirildi' : 'Bot töxtatildi');
    } catch (err) { toast(err.message, 'err'); } finally { setBusy(''); }
  };

  const test = async () => {
    setBusy('test');
    try {
      const { results } = await api(`/telegram/${bot.id}/test`, { method: 'POST' });
      setTestResults(results);
    } catch (err) { toast(err.message, 'err'); } finally { setBusy(''); }
  };

  const remove = async () => {
    const ok = await confirm({ title: 'Botni öçiriş', text: `@${bot.username} paneldan öçiriladi va işlaşdan töxtaydi. Adminlar röyxati ham öçadi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    setBusy('remove');
    try {
      await api(`/telegram/${bot.id}`, { method: 'DELETE' });
      toast('Bot öçirildi');
      onRemove(bot.id);
    } catch (err) { toast(err.message, 'err'); setBusy(''); }
  };

  return (
    <article className="tg-bot">
      <header className="tg-bot__head">
        <span className="tg-bot__av" aria-hidden="true"><Bot {...IC} /></span>
        <span className="tg-bot__id">
          <b>{bot.name}</b>
          <a href={`https://t.me/${bot.username}`} target="_blank" rel="noreferrer">@{bot.username}</a>
        </span>
        <span className={`a-badge a-badge--${st.tone}`}><Icon name={st.tone === 'good' ? 'done' : st.tone === 'bad' ? 'alert' : 'dot'} />{st.label}</span>
        <span className="tg-bot__spacer" />
        <span className="tg-bot__power">
          <span>{bot.active ? 'Yoqilgan' : 'Öçirilgan'}</span>
          <Switch checked={bot.active} disabled={busy === 'active'} onChange={setActive} label="Botni yoqiş" />
        </span>
      </header>

      <div className="tg-bot__meta">
        <span><KeyRound {...IC} />Token: <code>••••••{bot.tokenHint}</code></span>
        {bot.lastSeenAt && <span><Icon name="clock" />Oxirgi aloqa: {fmtDateTime(bot.lastSeenAt)}</span>}
        {bot.createdBy && <span><Icon name="user" />Qöşgan: {bot.createdBy}</span>}
      </div>

      {bot.lastError && bot.active && (
        <p className="tg-alert" role="status"><Icon name="alert" /><span><b>Xatolik:</b> {bot.lastError}</span></p>
      )}

      <div className="tg-bot__body">
        <Features bot={bot} onSave={patch} />
        <Admins bot={bot} onSave={patch} />
      </div>

      {testResults && (
        <div className="tg-test" role="status">
          <b>Sinov natijasi</b>
          <ul>
            {testResults.map((r) => (
              <li key={r.chatId} className={r.ok ? 'is-ok' : 'is-err'}>
                <Icon name={r.ok ? 'done' : 'reject'} />{r.name || r.chatId}: {r.ok ? 'xabar yetkazildi' : r.error}
              </li>
            ))}
          </ul>
          <button type="button" className="a-iconbtn" onClick={() => setTestResults(null)} aria-label="Yopiş"><X {...IC} /></button>
        </div>
      )}

      <footer className="tg-bot__foot">
        <button type="button" className="a-btn a-btn--sm" onClick={test} disabled={busy === 'test' || !bot.active}>
          <Icon name={busy === 'test' ? 'spin' : 'send'} spin={busy === 'test'} />Sinov xabari
        </button>
        <button type="button" className="a-btn a-btn--sm a-btn--ghost" onClick={() => setTokenOpen(true)}><KeyRound {...IC} />Tokenni almaştiriş</button>
        <span className="tg-bot__spacer" />
        <button type="button" className="a-btn a-btn--sm a-btn--dangerghost" onClick={remove} disabled={busy === 'remove'}><Trash2 {...IC} />Öçiriş</button>
      </footer>

      {tokenOpen && <TokenModal bot={bot} onClose={() => setTokenOpen(false)} onSave={patch} />}
    </article>
  );
}

function TokenModal({ bot, onClose, onSave }) {
  const { toast } = useFeedback();
  const [token, setToken] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!BOT_TOKEN.test(token)) return setError('Token notöğri körinişda');
    setSaving(true);
    try {
      await onSave({ token });
      toast('Token yangilandi, bot qayta ulandi');
      onClose();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  };
  return (
    <Modal title={`@${bot.username} — yangi token`} onClose={onClose} size="sm">
      <form onSubmit={submit} noValidate>
        <div className="a-field a-field--wide">
          <label htmlFor="tg-newtoken">Yangi token</label>
          <TokenInput id="tg-newtoken" value={token} onChange={setToken} autoFocus />
          <small>BotFather → /mybots → API Token → Revoke. Faqat şu botning tokeni qabul qilinadi.</small>
        </div>
        {error && <p className="tg-error" role="alert"><Icon name="alert" />{error}</p>}
        <div className="tg-addform__actions">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
          <button type="submit" className="a-btn" disabled={saving || !token}><Icon name={saving ? 'spin' : 'check'} spin={saving} />Saqlaş</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Sahifa ---------- */
const STEPS = [
  { t: 'Bot yarating', d: 'Telegram’da @BotFather ga /newbot yuboring va tokenni oling' },
  { t: 'Tokenni ulang', d: 'Tokenni şu yerga qöying — bot darhol işga tuşadi' },
  { t: 'Adminlarni qöşing', d: 'Har bir admin botga /start va /id yuboradi, ID sini şu yerga kiritasiz' },
  { t: 'Foydalaning', d: 'Botga /admin yuboring: statistika, qidiruvlar va murojaatlar tugmalari' },
];

export default function TelegramSettingsPage() {
  const { data, error, loading, reload } = useLoad('/telegram');
  const [bots, setBots] = useState(null);
  const [adding, setAdding] = useState(false);
  const list = bots ?? data?.bots ?? [];

  const upsert = (bot) => setBots((prev) => {
    const cur = prev ?? data?.bots ?? [];
    return cur.some((b) => b.id === bot.id) ? cur.map((b) => (b.id === bot.id ? bot : b)) : [...cur, bot];
  });
  const removeBot = (id) => setBots((prev) => (prev ?? data?.bots ?? []).filter((b) => b.id !== id));

  return (
    <>
      <PageHead title="Telegram bot" desc="Murojaatlar haqida bildirişnoma, statistika va qidiruvlar — faqat administratorlar uçun" back={{ href: '/admin/sozlamalar', label: 'Sayt sozlamalari' }}>
        {list.length > 0 && <button type="button" className="a-btn" onClick={() => setAdding(true)}><Plus {...IC} />Bot qöşiş</button>}
      </PageHead>

      <ol className="tg-steps">
        {STEPS.map((s, i) => (
          <li key={s.t}><span>{i + 1}</span><b>{s.t}</b><small>{s.d}</small></li>
        ))}
      </ol>

      <LoadState loading={loading} error={error} empty={!data && !bots} onRetry={reload}>
        {list.length === 0 ? (
          <section className="tg-empty">
            <span className="tg-empty__ic" aria-hidden="true"><Send {...IC} /></span>
            <h2>Birinçi botni ulang</h2>
            <p>Token qöyilgaç, bot server içida işga tuşadi. Alohida server yoki webhook kerak emas.</p>
            <AddBotForm inline onDone={upsert} />
          </section>
        ) : (
          <div className="tg-bots">
            {list.map((b) => <BotCard key={b.id} bot={b} onChange={upsert} onRemove={removeBot} />)}
          </div>
        )}
      </LoadState>

      {adding && (
        <Modal title="Yangi bot qöşiş" onClose={() => setAdding(false)}>
          <AddBotForm onDone={(b) => { upsert(b); setAdding(false); }} onCancel={() => setAdding(false)} />
        </Modal>
      )}
    </>
  );
}
