'use client';

import { useMemo, useState } from 'react';
import { Crown, KeyRound, PenLine, Headset, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';
import { useAdmin } from '@/components/AdminShell';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, api, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';
import { formatPhone } from '@/lib/password-format';
import { ROLES, canManageRole } from '@/lib/roles';
import './users.css';

const ROLE_META = {
  superadmin: { Glyph: Crown, tone: 'super' },
  admin: { Glyph: ShieldAlert, tone: 'admin' },
  editor: { Glyph: PenLine, tone: 'editor' },
  operator: { Glyph: Headset, tone: 'operator' },
};

const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

/** Bazadagi UTC vaqt -> "5 daqiqa oldin" */
function relTime(v) {
  if (!v) return null;
  const d = new Date(`${v.replace(' ', 'T')}Z`);
  const s = (Date.now() - d.getTime()) / 1000;
  if (Number.isNaN(s)) return null;
  if (s < 60) return 'hozirgina';
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} kun oldin`;
  if (s < 86400 * 365) return `${Math.floor(s / 86400 / 30)} oy oldin`;
  return `${Math.floor(s / 86400 / 365)} yil oldin`;
}
const isRecent = (v) => v && Date.now() - new Date(`${v.replace(' ', 'T')}Z`).getTime() < 86400 * 1000;

/** Parol kuchi: serverdagi qoidalarga mos (12+ belgi, harf va raqam) */
function strength(p) {
  if (!p) return { score: 0, label: '' };
  const okBase = p.length >= 12 && /\p{L}/u.test(p) && /\d/.test(p);
  let score = 0;
  if (p.length >= 8) score++;
  if (okBase) score++;
  if (p.length >= 16) score++;
  if (/[^\p{L}\d]/u.test(p) && /\p{Lu}/u.test(p)) score++;
  if (!okBase) score = Math.min(score, 1);
  return { score, label: ['Juda zaif', 'Zaif', 'Yaxşi', 'Kuçli', 'Juda kuçli'][score], ok: okBase };
}

function genPassword() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
  const num = '23456789';
  const sym = '!@#$%&*?';
  const all = abc + num + sym;
  const rnd = (s) => s[crypto.getRandomValues(new Uint32Array(1))[0] % s.length];
  const chars = [rnd(abc.slice(0, 24)), rnd(abc.slice(24)), rnd(num), rnd(num), rnd(sym)];
  while (chars.length < 16) chars.push(rnd(all));
  return chars.sort(() => crypto.getRandomValues(new Uint8Array(1))[0] - 128).join('');
}

function Avatar({ name, role, size = 'md' }) {
  return <span className={`us-av us-av--${ROLE_META[role]?.tone ?? 'editor'} us-av--${size}`} aria-hidden="true">{initials(name)}</span>;
}

function RoleTag({ role }) {
  const meta = ROLE_META[role];
  if (!meta) return null;
  const { Glyph } = meta;
  return <span className={`us-role us-role--${meta.tone}`}><Glyph size={14} strokeWidth={2} aria-hidden="true" />{ROLES[role]?.label}</span>;
}

function UserForm({ item, onClose, onSaved }) {
  const { toast } = useFeedback();
  const { user: me } = useAdmin();
  const [form, setForm] = useState({
    name: item?.name ?? '',
    phone: item ? formatPhone(item.phone) : '',
    role: item?.role ?? 'editor',
    active: item ? Boolean(item.active) : true,
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [show, setShow] = useState(false);
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
  };
  const pw = strength(form.password);

  const generate = async () => {
    const p = genPassword();
    setForm((f) => ({ ...f, password: p }));
    setErrors((er) => ({ ...er, password: false }));
    setShow(true);
    try { await navigator.clipboard.writeText(p); toast('Parol yaratildi va nusxalandi'); } catch { toast('Parol yaratildi'); }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (item) await api(`/users/${item.id}`, { method: 'PUT', body: form });
      else await api('/users', { method: 'POST', body: form });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title={item ? 'Foydalanuvçini tahrirlaş' : 'Yangi foydalanuvçi'} onClose={onClose} size="md">
      <form className="a-stack us-form" onSubmit={save} noValidate>
        <div className="us-form__who">
          <Avatar name={form.name || 'Yangi'} role={form.role} size="lg" />
          <div>
            <b>{form.name || 'Ism kiritilmagan'}</b>
            <small>{form.phone || 'Telefon raqam'} · {ROLES[form.role]?.label}</small>
          </div>
        </div>
        <div className="us-form__grid">
          <Field label="F.I.Ş." required error={errors.name}><input value={form.name} onChange={set('name')} autoComplete="off" placeholder="Familiya Ism Şarif" /></Field>
          <Field label="Telefon raqam" required error={errors.phone} hint="Tizimga şu raqam bilan kiradi"><input type="tel" value={form.phone} onChange={set('phone')} placeholder="+998 90 123 45 67" autoComplete="off" /></Field>
        </div>

        <fieldset className="us-roles">
          <legend>Rol <span className="us-req">*</span></legend>
          {Object.entries(ROLES).filter(([k]) => canManageRole(me, k)).map(([k, r]) => {
            const { Glyph, tone } = ROLE_META[k];
            return (
              <label key={k} className={`us-roleopt us-roleopt--${tone}${form.role === k ? ' is-on' : ''}`}>
                <input type="radio" name="role" value={k} checked={form.role === k} onChange={set('role')} />
                <span className="us-roleopt__ic"><Glyph size={18} strokeWidth={2} aria-hidden="true" /></span>
                <span className="us-roleopt__text"><b>{r.label}</b><small>{r.hint}</small></span>
                <span className="us-roleopt__tick"><Icon name="check" /></span>
              </label>
            );
          })}
        </fieldset>

        <Field label={item ? 'Yangi parol' : 'Parol'} required={!item} error={errors.password} hint={item ? 'Özgartirmaslik uçun böş qoldiring. Kamida 12 belgi, harf va raqam.' : 'Kamida 12 belgi, harf va raqam'}>
          <div className="us-pw">
            <input type={show ? 'text' : 'password'} value={form.password} onChange={set('password')} autoComplete="new-password" spellCheck={false} aria-label={item ? "Yangi parol" : "Parol"} />
            <button type="button" className="us-pw__btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Parolni yaşiriş' : 'Parolni körsatiş'} title={show ? 'Yaşiriş' : 'Körsatiş'}><Icon name={show ? 'eyeOff' : 'eye'} /></button>
            <button type="button" className="us-pw__btn us-pw__gen" onClick={generate} title="Kuçli parol yaratiş"><Sparkles size={15} strokeWidth={2} aria-hidden="true" />Yaratiş</button>
          </div>
        </Field>
        {form.password && (
          <div className={`us-meter us-meter--${pw.score}`} aria-live="polite">
            <div className="us-meter__bars">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= pw.score ? 'is-on' : ''} />)}</div>
            <span>{pw.label}{!pw.ok && ' · talablarga mos emas'}</span>
          </div>
        )}

        {item && (
          <label className={`us-switch${form.active ? ' is-on' : ''}`}>
            <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
            <span className="us-switch__track"><span /></span>
            <span className="us-switch__text"><b>{form.active ? 'Faol' : 'Bloklangan'}</b><small>Öçirilsa, foydalanuvçi tizimga kira olmaydi</small></span>
          </label>
        )}
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

function Ring({ value, total }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <span className="us-ring" aria-label={`${pct}%`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r={r} className="us-ring__bg" />
        <circle cx="32" cy="32" r={r} className="us-ring__fg" strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} />
      </svg>
      <b>{pct}%</b>
    </span>
  );
}

export default function UsersPage() {
  const { user: me } = useAdmin();
  const { toast, confirm } = useFeedback();
  const { data, loading, error, reload } = useLoad('/users');
  const [editing, setEditing] = useState(null);
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');

  const items = data?.items ?? [];
  const stats = useMemo(() => {
    const by = { superadmin: 0, admin: 0, editor: 0, operator: 0 };
    let active = 0; let tfa = 0; let risky = 0;
    for (const u of items) {
      by[u.role] = (by[u.role] ?? 0) + 1;
      if (u.active) active++;
      if (u.totp_enabled === 1) tfa++;
      if (u.active && (u.is_demo === 1 || u.totp_enabled !== 1)) risky++;
    }
    return { by, active, tfa, risky, total: items.length };
  }, [items]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const digits = needle.replace(/\D/g, '');
    return items.filter((u) => (!role || u.role === role)
      && (!needle || u.name.toLowerCase().includes(needle) || (digits && String(u.phone).includes(digits))));
  }, [items, role, q]);

  const remove = async (u) => {
    const ok = await confirm({ title: 'Foydalanuvçini öçiriş', text: `${u.name} tizimdan butunlay öçiriladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/users/${u.id}`, { method: 'DELETE' });
      toast('Foydalanuvçi öçirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  const resetTwoFactor = async (u) => {
    const ok = await confirm({ title: 'Ikki bosqiçli tasdiqni tiklaş', text: `${u.name} tizimdan çiqariladi va keyingi kirişda tasdiqni qaytadan yoqadi. Buni faqat şaxsini tekşirgandan keyin qiling: telefon yöqolgan bölişi kerak.`, action: 'Tiklaş', danger: true });
    if (!ok) return;
    try {
      await api(`/users/${u.id}/two-factor`, { method: 'DELETE' });
      toast('Tiklandi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  const chips = [{ value: '', label: 'Hammasi', count: stats.total }, ...Object.entries(ROLES).map(([k, r]) => ({ value: k, label: r.label, count: stats.by[k] ?? 0 }))];

  return (
    <div className="us">
      <PageHead title="Foydalanuvçilar" desc="Admin panelga kiriş huquqi va rollar">
        <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />Yangi foydalanuvçi</button>
      </PageHead>

      {!loading && !error && (
        <div className="us-overview">
          <div className="us-hero">
            <div className="us-hero__text">
              <span>Jamoa a’zolari</span>
              <b>{stats.total}</b>
              <small><i>{stats.active} faol</i>{stats.total - stats.active > 0 && <> · {stats.total - stats.active} bloklangan</>}</small>
            </div>
            <div className="us-hero__stack">
              {items.slice(0, 5).map((u) => <Avatar key={u.id} name={u.name} role={u.role} />)}
              {items.length > 5 && <span className="us-av us-av--more">+{items.length - 5}</span>}
            </div>
            <div className="us-hero__roles">
              {Object.entries(ROLES).map(([k, r]) => (
                <span key={k}><i className={`us-dot us-dot--${ROLE_META[k].tone}`} />{r.label} <b>{stats.by[k] ?? 0}</b></span>
              ))}
            </div>
          </div>

          <div className="us-kpi us-kpi--good">
            <div className="us-kpi__head"><span className="us-kpi__ic"><Icon name="shield" /></span>Ikki bosqiçli tasdiq</div>
            <div className="us-kpi__row">
              <Ring value={stats.tfa} total={stats.total} />
              <div><b>{stats.tfa}<em>/{stats.total}</em></b><small>2FA yoqilgan</small></div>
            </div>
          </div>

          <div className="us-kpi us-kpi--active">
            <div className="us-kpi__head"><span className="us-kpi__ic"><UserCheck size={17} strokeWidth={2} aria-hidden="true" /></span>Faol hisoblar</div>
            <b>{stats.active}</b>
            <small>Tizimga kira oladi</small>
            <div className="us-kpi__bar"><i style={{ width: `${stats.total ? (stats.active / stats.total) * 100 : 0}%` }} /></div>
          </div>

          <div className={`us-kpi ${stats.risky ? 'us-kpi--warn' : 'us-kpi--good'}`}>
            <div className="us-kpi__head"><span className="us-kpi__ic"><KeyRound size={17} strokeWidth={2} aria-hidden="true" /></span>Xavfsizlik</div>
            <b>{stats.risky || <Icon name="done" />}</b>
            <small>{stats.risky ? 'hisobda demo parol yoki 2FA yöq' : 'Barça hisoblar himoyalangan'}</small>
          </div>
        </div>
      )}

      <div className="us-toolbar">
        <div className="us-chips" role="tablist" aria-label="Rol böyiça">
          {chips.map((c) => (
            <button key={c.value || 'all'} type="button" role="tab" aria-selected={role === c.value} className={`us-chip${role === c.value ? ' is-on' : ''}`} onClick={() => setRole(c.value)}>
              {c.value && <i className={`us-dot us-dot--${ROLE_META[c.value].tone}`} />}{c.label}<span>{c.count}</span>
            </button>
          ))}
        </div>
        <label className="us-search">
          <Icon name="search" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism yoki telefon böyiça" aria-label="Foydalanuvçini qidiriş" />
        </label>
      </div>

      <LoadState loading={loading} error={error} onRetry={reload} empty={!items.length}>
        {shown.length ? (
          <div className="us-grid">
            {shown.map((u, i) => {
              const self = u.id === me.id;
              const rel = relTime(u.last_login_at);
              return (
                <article key={u.id} className={`us-card${u.active ? '' : ' is-off'}${self ? ' is-me' : ''}`} style={{ '--i': i }}>
                  <div className={`us-card__band us-card__band--${ROLE_META[u.role]?.tone}`} />
                  <div className="us-card__top">
                    <div className="us-card__avwrap">
                      <Avatar name={u.name} role={u.role} size="lg" />
                      {u.active && isRecent(u.last_login_at) && <span className="us-online" title="Sönggi 24 soatda kirgan" />}
                    </div>
                    <div className="us-card__actions">
                      {canManageRole(me, u.role) && u.totp_enabled === 1 && !self && <button type="button" className="a-iconbtn" onClick={() => resetTwoFactor(u)} aria-label="Ikki bosqiçli tasdiqni tiklaş" title="2FA ni tiklaş"><Icon name="restore" /></button>}
                      {canManageRole(me, u.role) && <button type="button" className="a-iconbtn" onClick={() => setEditing(u)} aria-label="Tahrirlaş" title="Tahrirlaş"><Icon name="edit" /></button>}
                      {!self && canManageRole(me, u.role) && <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(u)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>}
                    </div>
                  </div>
                  <button type="button" className="us-card__name" onClick={() => canManageRole(me, u.role) && setEditing(u)}>
                    {u.name}{self && <span className="us-me">Siz</span>}
                  </button>
                  <a className="us-card__phone" href={`tel:+${u.phone}`}><Icon name="phone" />{formatPhone(u.phone)}</a>
                  <RoleTag role={u.role} />

                  <ul className="us-checks">
                    <li className={u.active ? 'ok' : 'bad'}><Icon name={u.active ? 'done' : 'reject'} />{u.active ? 'Faol' : 'Bloklangan'}</li>
                    <li className={u.totp_enabled === 1 ? 'ok' : 'muted'}><Icon name="lock" />{u.totp_enabled === 1 ? '2FA yoqilgan' : '2FA yöq'}</li>
                    <li className={u.is_demo === 1 ? 'warn' : 'ok'}><Icon name={u.is_demo === 1 ? 'alert' : 'shield'} />{u.is_demo === 1 ? 'Demo parol' : 'Parol özgartirilgan'}</li>
                  </ul>

                  <div className="us-card__foot" title={u.last_login_at ? fmtDateTime(u.last_login_at) : undefined}>
                    <Icon name="clock" />
                    {rel ? <><span>Oxirgi kiriş</span><b>{rel}</b></> : <span>Hali kirmagan</span>}
                  </div>
                </article>
              );
            })}
            <button type="button" className="us-card us-card--add" onClick={() => setEditing({})}>
              <span className="us-card--add__ic"><Icon name="plus" /></span>
              <b>Yangi foydalanuvçi</b>
              <small>Muharrir yoki operator qöşing</small>
            </button>
          </div>
        ) : (
          <div className="us-empty">
            <Icon name="search" />
            <b>Heç kim topilmadi</b>
            <small>Qidiruv yoki rol filtrini özgartirib köring</small>
            <button type="button" className="a-btn a-btn--ghost" onClick={() => { setQ(''); setRole(''); }}>Filtrni tozalaş</button>
          </div>
        )}
      </LoadState>

      {editing && <UserForm item={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </div>
  );
}
