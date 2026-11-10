'use client';

// Tarkibiy tuzilma: bo'linmalar va xodimlar. Ma'lumot "tarkibiy-tuzilma" sahifasining unit bloklarida turadi,
// shuning uchun o'zgarishlar tarixi va sayt ko'rinishi umumiy sahifa tizimi bilan bir xil ishlaydi.
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award, BookOpen, Building2, ChartColumn, ClipboardList, Database, Globe, GraduationCap, GripVertical, Laptop, Scale, Settings, ShieldCheck, Users,
} from 'lucide-react';
import { useAdmin } from '@/components/AdminShell';
import { FileField } from '@/components/MediaPicker';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, StatusBadge, api, useFeedback } from '@/components/ui';
import { assetUrl, slugify } from '@/lib/format';
import './structure.css';
import { foldNewLatin } from '@/lib/alifbo';

const SLUG = 'tarkibiy-tuzilma';
const PATH = `/pages/${SLUG}`;

// Saytdagi ikonka nomlari (src/components/Icon.jsx) va ularning paneldagi ko'rinishi
const UNIT_ICONS = [
  ['users', 'Odamlar', Users], ['clipboard', 'Hujjatlar', ClipboardList], ['chart', 'Tahlil', ChartColumn], ['scale', 'Huquq', Scale],
  ['database', 'Hisob-kitob', Database], ['building', 'Taşkilot', Building2], ['book', 'Kitob', BookOpen], ['shield', 'Himoya', ShieldCheck],
  ['gear', 'Texnik', Settings], ['laptop', 'Kompyuter', Laptop], ['globe', 'Xalqaro', Globe], ['award', 'Mukofot', Award],
];
const ICON_OF = Object.fromEntries(UNIT_ICONS.map(([v, , G]) => [v, G]));
// Har bo'linmaga o'z rangi: ro'yxatda va panelda bir-biridan tez ajralsin
const TONES = ['blue', 'teal', 'violet', 'amber', 'rose', 'green'];

function UnitGlyph({ icon, className }) {
  const Glyph = ICON_OF[icon] ?? Users;
  return <Glyph size="1.2em" strokeWidth={1.8} className={className} aria-hidden="true" />;
}

// Xodim kartasi to'liqligi: saytda ko'rinadigan ixtiyoriy maydonlar
const CHECKS = [
  ['photo', 'Rasm', 'image'], ['degree', 'Ilmiy daraja', 'award'], ['phone', 'Telefon', 'phone'], ['email', 'E-mail', 'mail'], ['bio', 'Biografiya', 'file'],
];
const has = (p, k) => (k === 'bio' ? Boolean(p.bio?.length) : Boolean(p[k]?.trim?.()));
const missingOf = (p) => CHECKS.filter(([k]) => !has(p, k));

const unitsOf = (data) => (data?.blocks ?? []).filter((b) => b.type === 'unit');
const toLines = (list) => (list ?? []).join('\n');
const fromLines = (text) => text.split('\n').map((t) => t.trim()).filter(Boolean);
const initials = (name) => (name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const norm = (s) => foldNewLatin((s ?? '').toLowerCase()).replace(/[‘’ʻʼ'`]/g, '');
const CHANGED = 'Röyxat boşqa joyda özgargan. Sahifani yangilab, qayta urinib köring.';

function findUnit(data, id) {
  const unit = unitsOf(data).find((u) => u.id === id);
  if (!unit) throw new Error('Bölinma topilmadi. Sahifani yangilab, qayta urinib köring.');
  return unit;
}

/** Xodimni bo'linma ichidan topadi: oraliqda boshqa admin ro'yxatni o'zgartirgan bo'lsa, boshqa odam ustiga yozilmasin */
function findStaffIndex(unit, index, name) {
  if (unit.staff?.[index]?.name !== name) throw new Error(CHANGED);
  return index;
}

function uniqueId(title, data) {
  const base = slugify(title) || 'bolim';
  const used = new Set((data.blocks ?? []).map((b) => b.id));
  let id = base;
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

/* ---------- Formalar ---------- */
function UnitForm({ unit, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: unit?.title ?? '',
    icon: unit?.icon ?? 'users',
    dutiesTitle: unit?.dutiesTitle ?? 'Asosiy vazifalar',
    duties: toLines(unit?.duties),
  });
  const [invalid, setInvalid] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const icons = UNIT_ICONS.some(([v]) => v === form.icon) ? UNIT_ICONS : [[form.icon, form.icon, Users], ...UNIT_ICONS];
  const dutyCount = fromLines(form.duties).length;

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setInvalid(true); return; }
    setSaving(true);
    const ok = await onSubmit({ title: form.title.trim(), icon: form.icon, dutiesTitle: form.dutiesTitle.trim(), duties: fromLines(form.duties) });
    if (!ok) setSaving(false);
  };

  return (
    <Modal title={unit ? 'Bölinmani tahrirlaş' : 'Yangi bölinma'} onClose={onClose}>
      <form className="a-stack" onSubmit={save} noValidate>
        <Field label="Bölinma nomi" required error={invalid}>
          <input value={form.title} autoFocus onChange={(e) => { setInvalid(false); set('title')(e); }} placeholder="Masalan: Kadrlar bölimi" />
        </Field>
        <fieldset className="st-icons">
          <legend>Ikonka</legend>
          <div className="st-icons__grid">
            {icons.map(([v, label, Glyph]) => (
              <label key={v} className={`st-icons__opt${form.icon === v ? ' is-active' : ''}`} title={label}>
                <input type="radio" name="unit-icon" value={v} checked={form.icon === v} onChange={set('icon')} />
                <Glyph size={20} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Vazifalar sarlavhasi"><input value={form.dutiesTitle} onChange={set('dutiesTitle')} /></Field>
        <Field label={`Asosiy vazifalar · ${dutyCount} ta`} hint="Har bir vazifani alohida qatorga yozing"><textarea rows={9} value={form.duties} onChange={set('duties')} /></Field>
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

function StaffForm({ person, unitTitle, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: person?.name ?? '',
    role: person?.role ?? '',
    degree: person?.degree ?? '',
    photo: person?.photo ?? '',
    phone: person?.phone ?? '',
    email: person?.email ?? '',
    bio: toLines(person?.bio),
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
    setErrors((e) => ({ ...e, [k]: false }));
  };

  const save = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const role = form.role.trim();
    const email = form.email.trim();
    const problems = { name: !name, role: !role, email: Boolean(email) && !/^\S+@\S+\.\S+$/.test(email) };
    if (Object.values(problems).some(Boolean)) { setErrors(problems); return; }

    // Formada yo'q maydonlar saqlanib qoladi; bo'sh qiymat saqlanmaydi
    const next = { ...person, name, role };
    const optional = { degree: form.degree.trim(), photo: form.photo.trim(), phone: form.phone.trim(), email };
    Object.entries(optional).forEach(([k, v]) => { if (v) next[k] = v; else delete next[k]; });
    next.bio = fromLines(form.bio);
    // Raqam o'zgarsa, eski havola qolib ketmasin: sayt yangisini raqamdan tuzadi
    if (optional.phone !== (person?.phone ?? '')) delete next.phoneHref;

    setSaving(true);
    const ok = await onSubmit(next);
    if (!ok) setSaving(false);
  };

  const preview = { ...form, bio: fromLines(form.bio) };
  const missing = missingOf(preview);

  return (
    <Modal title={person ? 'Xodimni tahrirlaş' : 'Yangi xodim'} onClose={onClose} size="lg">
      <form className="st-form" onSubmit={save} noValidate>
        <aside className="st-form__preview" aria-label="Saytdagi körinişi">
          <span className="st-form__label">Kartada şunday körinadi</span>
          <div className="st-form__card">
            <div className="st-form__photo">
              {form.photo.trim() ? <img src={assetUrl(form.photo.trim())} alt="" /> : <span>{initials(form.name) || <Icon name="user" />}</span>}
            </div>
            <b>{form.name.trim() || 'F.I.Ş.'}</b>
            <small>{form.role.trim() || 'Lavozimi'}</small>
            {form.degree.trim() && <em><GraduationCap size={14} aria-hidden="true" />{form.degree.trim()}</em>}
          </div>
          <div className={`st-form__meter${missing.length ? '' : ' is-full'}`}>
            <div className="st-form__bar" aria-hidden="true"><i style={{ width: `${((CHECKS.length - missing.length) / CHECKS.length) * 100}%` }} /></div>
            <span>{missing.length ? `Yetishmayapti: ${missing.map(([, l]) => l.toLowerCase()).join(', ')}` : 'Karta töliq'}</span>
          </div>
          {unitTitle && <span className="st-form__unit"><Icon name="org" />{unitTitle}</span>}
        </aside>
        <div className="st-form__fields">
          <div className="a-grid">
            <Field label="F.I.Ş." required error={errors.name}><input value={form.name} autoFocus onChange={set('name')} /></Field>
            <Field label="Lavozimi" required error={errors.role}><input value={form.role} onChange={set('role')} /></Field>
            <Field label="Ilmiy darajasi"><input value={form.degree} onChange={set('degree')} placeholder="Masalan: b.f.n., dotsent" /></Field>
            <Field label="Telefon"><input type="tel" value={form.phone} onChange={set('phone')} placeholder="(71) 233-11-43" /></Field>
            <Field label="E-mail" error={errors.email} wide><input type="email" value={form.email} onChange={set('email')} placeholder="ism@oak.uz" /></Field>
          </div>
          <Field label="Rasm" hint="Tik (3:4) rasm kartada eng yaxşi körinadi"><FileField value={form.photo} onChange={set('photo')} /></Field>
          <Field label="Biografiya" hint="Har bir xatboşini alohida qatorga yozing"><textarea rows={6} value={form.bio} onChange={set('bio')} /></Field>
          <div className="a-modal__foot">
            <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
            <SaveButton saving={saving} />
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Ko'rsatkichlar ---------- */
function Overview({ units, onIncomplete, incompleteOnly }) {
  const staff = units.flatMap((u) => u.staff ?? []);
  const duties = units.reduce((s, u) => s + (u.duties?.length ?? 0), 0);
  const total = staff.length * CHECKS.length;
  const filled = staff.reduce((s, p) => s + CHECKS.length - missingOf(p).length, 0);
  const pct = total ? Math.round((filled / total) * 100) : 100;
  const gaps = CHECKS.map(([k, label]) => [label, staff.filter((p) => !has(p, k)).length]).filter(([, n]) => n);
  const incomplete = staff.filter((p) => missingOf(p).length).length;
  const faces = staff.filter((p) => p.photo).slice(0, 7);

  return (
    <div className="st-overview">
      <div className="st-hero">
        <div className="st-hero__text">
          <span>Jamoa</span>
          <b>{staff.length} nafar xodim</b>
          <small>{units.length} ta bölinmada</small>
        </div>
        <div className="st-hero__faces" aria-hidden="true">
          {faces.map((p) => <img key={p.name} src={assetUrl(p.photo)} alt="" loading="lazy" />)}
          {staff.length > faces.length && <i>+{staff.length - faces.length}</i>}
        </div>
      </div>
      <div className="st-kpi">
        <span className="st-kpi__ic st-kpi__ic--blue"><Icon name="org" /></span>
        <b>{units.length}</b>
        <small>Bölinmalar</small>
      </div>
      <div className="st-kpi">
        <span className="st-kpi__ic st-kpi__ic--teal"><Icon name="list" /></span>
        <b>{duties}</b>
        <small>Asosiy vazifalar</small>
      </div>
      <button type="button" className={`st-kpi st-kpi--ring${incompleteOnly ? ' is-active' : ''}`} onClick={onIncomplete} aria-pressed={incompleteOnly} disabled={!incomplete && !incompleteOnly}>
        <span className="st-ring" style={{ '--p': pct }} aria-hidden="true"><i>{pct}%</i></span>
        <span className="st-kpi__text">
          <small>Ma’lumot töliqligi</small>
          {gaps.length ? <span>{gaps.map(([l, n]) => `${l.toLowerCase()} yöq: ${n}`).join(' · ')}</span> : <span>Barça kartalar töliq</span>}
          {incomplete > 0 && <em>{incompleteOnly ? 'Hammasini körsatiş' : `${incomplete} ta kartani köriş`}<Icon name="right" /></em>}
        </span>
      </button>
    </div>
  );
}

/* ---------- Xodim kartasi ---------- */
function Person({ p, i, n, unitLabel, drag, onEdit, onMove, onRemove }) {
  const missing = missingOf(p);
  const draggable = Boolean(drag);
  return (
    <li
      className={`st-person${drag?.over ? ' is-over' : ''}${drag?.self ? ' is-dragging' : ''}`}
      draggable={draggable}
      onDragStart={drag?.onStart}
      onDragEnd={drag?.onEnd}
      onDragOver={drag?.onOver}
      onDragLeave={drag?.onLeave}
      onDrop={drag?.onDrop}
    >
      <div className="st-person__photo">
        {p.photo ? <img src={assetUrl(p.photo)} alt="" loading="lazy" draggable={false} /> : <span className="st-person__initials">{initials(p.name)}</span>}
        {!unitLabel && <span className="st-person__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>}
        {draggable && <span className="st-person__grip" title="Sudrab tartibini özgartiring" aria-hidden="true"><GripVertical size={16} /></span>}
        <div className="st-person__tools">
          {onMove && (
            <>
              <button type="button" disabled={i === 0} onClick={() => onMove(-1)} aria-label={`${p.name}: oldinga`} title="Oldinga"><Icon name="left" /></button>
              <button type="button" disabled={i === n - 1} onClick={() => onMove(1)} aria-label={`${p.name}: keyinga`} title="Keyinga"><Icon name="right" /></button>
            </>
          )}
          <button type="button" className="is-danger" onClick={onRemove} aria-label={`${p.name}: öçiriş`} title="Öçiriş"><Icon name="trash" /></button>
        </div>
      </div>
      <button type="button" className="st-person__body" onClick={onEdit} aria-label={`${p.name}: tahrirlaş`}>
        {unitLabel && <span className="st-person__unit">{unitLabel}</span>}
        <b>{p.name}</b>
        <small className="a-clamp">{p.role}</small>
        {p.degree && <em><GraduationCap size={14} aria-hidden="true" />{p.degree}</em>}
        <span className="st-person__edit" aria-hidden="true"><Icon name="edit" />Tahrirlaş</span>
      </button>
      <footer className="st-person__checks">
        {CHECKS.map(([k, label, icon]) => {
          const ok = has(p, k);
          return <span key={k} className={ok ? 'is-ok' : ''} title={`${label}: ${ok ? 'kiritilgan' : 'kiritilmagan'}`}><Icon name={icon} /><span className="st-sr">{label}: {ok ? 'kiritilgan' : 'kiritilmagan'}</span></span>;
        })}
        <span className={`st-person__score${missing.length ? '' : ' is-full'}`}>{CHECKS.length - missing.length}/{CHECKS.length}</span>
      </footer>
    </li>
  );
}

/* ---------- Sahifa ---------- */
export default function StructurePage() {
  const { siteUrl } = useAdmin();
  const { toast, confirm } = useFeedback();
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [tab, setTab] = useState('staff');
  const [query, setQuery] = useState('');
  const [incompleteOnly, setIncompleteOnly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(null); // { kind: 'staff', unitId, index, name } | { kind: 'unit', id }
  const [over, setOver] = useState(null); // tushirish joyi: 'staff:<i>' | 'unit:<id>'

  const load = useCallback(() => {
    setError('');
    return api(PATH).then(setPage).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  /** Har o'zgarish eng yangi holat ustiga qo'llanadi: boshqa adminning ishi ustidan yozilmasin */
  const commit = async (change, message) => {
    setBusy(true);
    try {
      const fresh = await api(PATH);
      const data = structuredClone(fresh.data);
      change(data);
      await api(PATH, { method: 'PUT', body: { status: fresh.status, data } });
      setPage(await api(PATH));
      toast(message);
      setModal(null);
      return true;
    } catch (e) {
      toast(e.message, 'err');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const units = unitsOf(page?.data);
  const active = units.find((u) => u.id === activeId) ?? units[0];
  const toneOf = (id) => TONES[Math.max(0, units.findIndex((u) => u.id === id)) % TONES.length];

  const addUnit = async (values) => {
    let id;
    const ok = await commit((data) => {
      id = uniqueId(values.title, data);
      data.blocks.push({ type: 'unit', id, ...values, staff: [] });
    }, 'Bölinma qöşildi');
    if (ok) { setActiveId(id); setTab('staff'); }
    return ok;
  };

  const updateUnit = (id, values) => commit((data) => {
    const unit = findUnit(data, id);
    // Tezkor havolada alohida qisqa nom bo'lishi mumkin: faqat nom yoki ikonka o'zgarganda yangilanadi
    const nav = data.blocks.find((b) => b.type === 'unitnav')?.items?.find((it) => it.id === id);
    if (nav && values.title !== unit.title) nav.title = values.title;
    if (nav && values.icon !== unit.icon) nav.icon = values.icon;
    Object.assign(unit, values);
  }, 'Bölinma saqlandi');

  const removeUnit = async (unit) => {
    const count = unit.staff?.length ?? 0;
    const ok = await confirm({
      title: 'Bölinmani öçiriş',
      text: `“${unit.title}” bölinmasi${count ? ` va undagi ${count} nafar xodim` : ''} saytdan öçiriladi. Kerak bölsa, Sahifalar bölimidagi özgarişlar tarixidan tiklaş mumkin.`,
      action: 'Öçiriş',
      danger: true,
    });
    if (!ok) return;
    commit((data) => {
      findUnit(data, unit.id);
      data.blocks = data.blocks.filter((b) => !(b.type === 'unit' && b.id === unit.id));
      const nav = data.blocks.find((b) => b.type === 'unitnav');
      if (nav?.items) nav.items = nav.items.filter((it) => it.id !== unit.id);
    }, 'Bölinma öçirildi');
  };

  /** Bo'linmani boshqa o'ringa qo'yadi: boshqa bloklar (tezkor havola va h.k.) joyida qoladi */
  const moveUnitTo = (id, to) => commit((data) => {
    const list = unitsOf(data);
    const from = list.findIndex((u) => u.id === id);
    if (from < 0 || !list[to]) throw new Error(CHANGED);
    const slots = list.map((u) => data.blocks.indexOf(u));
    const [moved] = list.splice(from, 1);
    list.splice(to, 0, moved);
    slots.forEach((slot, k) => { data.blocks[slot] = list[k]; });
  }, 'Tartib saqlandi');

  const addStaff = (unitId, person) => commit((data) => {
    const unit = findUnit(data, unitId);
    unit.staff = [...(unit.staff ?? []), person];
  }, 'Xodim qöşildi');

  const updateStaff = (unitId, i, name, person) => commit((data) => {
    const unit = findUnit(data, unitId);
    unit.staff[findStaffIndex(unit, i, name)] = person;
  }, 'Xodim saqlandi');

  const removeStaff = async (unit, i, p) => {
    const ok = await confirm({ title: 'Xodimni öçiriş', text: `${p.name} “${unit.title}” bölinmasidan öçiriladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    commit((data) => {
      const u = findUnit(data, unit.id);
      u.staff.splice(findStaffIndex(u, i, p.name), 1);
    }, 'Xodim öçirildi');
  };

  const moveStaffTo = (unitId, i, name, to) => commit((data) => {
    const unit = findUnit(data, unitId);
    findStaffIndex(unit, i, name);
    if (!unit.staff[to]) throw new Error(CHANGED);
    const [moved] = unit.staff.splice(i, 1);
    unit.staff.splice(to, 0, moved);
  }, 'Tartib saqlandi');

  const transferStaff = (fromId, i, name, toId) => commit((data) => {
    const from = findUnit(data, fromId);
    const to = findUnit(data, toId);
    const [moved] = from.staff.splice(findStaffIndex(from, i, name), 1);
    to.staff = [...(to.staff ?? []), moved];
  }, 'Xodim boşqa bölinmaga ötkazildi');

  /* ----- Sudrash ----- */
  const endDrag = () => { setDrag(null); setOver(null); };
  const allowDrop = (key) => (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (over !== key) setOver(key); };
  const leave = (key) => () => setOver((o) => (o === key ? null : o));
  const startDrag = (value) => (e) => {
    if (busy) { e.preventDefault(); return; }
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', value.name ?? value.id);
    setDrag(value);
  };

  const dropOnUnit = (unit, index) => (e) => {
    e.preventDefault();
    const d = drag;
    endDrag();
    if (!d) return;
    if (d.kind === 'unit' && d.id !== unit.id) moveUnitTo(d.id, index);
    if (d.kind === 'staff' && d.unitId !== unit.id) transferStaff(d.unitId, d.index, d.name, unit.id);
  };

  const dropOnPerson = (unit, index) => (e) => {
    e.preventDefault();
    const d = drag;
    endDrag();
    if (d?.kind === 'staff' && d.unitId === unit.id && d.index !== index) moveStaffTo(unit.id, d.index, d.name, index);
  };

  /* ----- Qidiruv va filtr: hamma bo'linmalar bo'yicha ----- */
  const q = norm(query.trim());
  const filtering = Boolean(q) || incompleteOnly;
  const results = useMemo(() => {
    if (!filtering) return [];
    return units.flatMap((unit) => (unit.staff ?? [])
      .map((p, i) => ({ unit, p, i }))
      .filter(({ p }) => (!q || norm(`${p.name} ${p.role} ${p.degree ?? ''}`).includes(q)) && (!incompleteOnly || missingOf(p).length)));
  }, [units, q, incompleteOnly, filtering]);

  const openStaff = (unit, i, p) => setModal({ type: 'staff', unitId: unit.id, unitTitle: unit.title, index: i, person: p });
  const modalUnitTitle = modal?.unitTitle ?? units.find((u) => u.id === modal?.unitId)?.title;

  return (
    <div className="st">
      <PageHead title="Tarkibiy tuzilma" desc="Bölinmalar, ularning xodimlari va asosiy vazifalari. Özgariş saqlangaç saytda körinadi.">
        <a className="a-btn a-btn--ghost" href={`${siteUrl}/${SLUG}`} target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda köriş</a>
        <Link className="a-btn a-btn--ghost" href={`/admin/sahifalar/${SLUG}`}><Icon name="pages" />Sarlavha va raqamlar</Link>
        <button type="button" className="a-btn" disabled={!page} onClick={() => setModal({ type: 'unit' })}><Icon name="plus" />Yangi bölinma</button>
      </PageHead>

      {page?.status === 'draft' && (
        <p className="a-meta" role="status" style={{ marginBottom: 14 }}><StatusBadge status="draft" /> Sahifa qoralama holatida va saytda körinmaydi.</p>
      )}

      {!page || !units.length ? (
        <section className="a-card">
          <LoadState loading={!page && !error} error={error} onRetry={load} empty emptyText="Hali bölinma yöq. “Yangi bölinma” tugmasini bosing." />
        </section>
      ) : (
        <>
          <Overview units={units} incompleteOnly={incompleteOnly} onIncomplete={() => setIncompleteOnly((v) => !v)} />

          <div className={`st-layout${busy ? ' is-busy' : ''}`}>
            {/* Bo'linmalar ro'yxati */}
            <aside className="st-rail" aria-label="Bölinmalar">
              <label className="st-search">
                <Icon name="search" />
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Xodim qidiriş" aria-label="Xodim qidiriş" />
                {query && <button type="button" onClick={() => setQuery('')} aria-label="Tozalaş"><Icon name="close" /></button>}
              </label>
              <div className="st-rail__label">
                <span>Bölinmalar</span>
                <small>{drag?.kind === 'staff' ? 'Boşqa bölinmaga taşlang' : 'Sudrab tartiblang'}</small>
              </div>
              <ol className="st-units">
                {units.map((unit, u) => {
                  const staff = unit.staff ?? [];
                  const key = `unit:${unit.id}`;
                  const isActive = !filtering && active?.id === unit.id;
                  const canDrop = (drag?.kind === 'unit' && drag.id !== unit.id) || (drag?.kind === 'staff' && drag.unitId !== unit.id);
                  return (
                    <li
                      key={unit.id}
                      className={`st-unit st-tone--${toneOf(unit.id)}${isActive ? ' is-active' : ''}${canDrop && over === key ? ' is-over' : ''}${drag?.kind === 'unit' && drag.id === unit.id ? ' is-dragging' : ''}`}
                      draggable={!busy}
                      onDragStart={startDrag({ kind: 'unit', id: unit.id })}
                      onDragEnd={endDrag}
                      onDragOver={canDrop ? allowDrop(key) : undefined}
                      onDragLeave={leave(key)}
                      onDrop={canDrop ? dropOnUnit(unit, u) : undefined}
                    >
                      <button type="button" className="st-unit__btn" aria-current={isActive ? 'true' : undefined} onClick={() => { setActiveId(unit.id); setQuery(''); setIncompleteOnly(false); }}>
                        <span className="st-unit__ic"><UnitGlyph icon={unit.icon} /></span>
                        <span className="st-unit__text">
                          <b>{unit.title}</b>
                          <small>{staff.length} xodim · {unit.duties?.length ?? 0} vazifa</small>
                        </span>
                        <span className="st-unit__faces" aria-hidden="true">
                          {staff.slice(0, 3).map((p) => (p.photo ? <img key={p.name} src={assetUrl(p.photo)} alt="" loading="lazy" draggable={false} /> : <i key={p.name}>{initials(p.name)}</i>))}
                        </span>
                      </button>
                      <span className="st-unit__order">
                        <button type="button" disabled={u === 0 || busy} onClick={() => moveUnitTo(unit.id, u - 1)} aria-label={`${unit.title}: yuqoriga`}><Icon name="caretUp" /></button>
                        <button type="button" disabled={u === units.length - 1 || busy} onClick={() => moveUnitTo(unit.id, u + 1)} aria-label={`${unit.title}: pastga`}><Icon name="caretDown" /></button>
                      </span>
                    </li>
                  );
                })}
              </ol>
              <button type="button" className="st-rail__add" onClick={() => setModal({ type: 'unit' })}><Icon name="plus" />Yangi bölinma</button>
            </aside>

            {/* Tanlangan bo'linma yoki qidiruv natijalari */}
            <section className="st-panel" aria-live="polite">
              <div className="st-panel__progress" aria-hidden="true" />
              {filtering ? (
                <>
                  <header className="st-panel__head st-panel__head--search">
                    <div className="st-panel__title">
                      <h2>{incompleteOnly && !q ? 'Töliq bölmagan kartalar' : `“${query.trim()}” böyiça`}</h2>
                      <small>{results.length} nafar xodim topildi{incompleteOnly && q ? ' · faqat töliq bölmaganlar' : ''}</small>
                    </div>
                    <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => { setQuery(''); setIncompleteOnly(false); }}><Icon name="close" />Filtrni tozalaş</button>
                  </header>
                  {results.length ? (
                    <ul className="st-grid">
                      {results.map(({ unit, p, i }) => (
                        <Person
                          key={`${unit.id}-${i}-${p.name}`}
                          p={p}
                          i={i}
                          n={unit.staff.length}
                          unitLabel={unit.title}
                          onEdit={() => openStaff(unit, i, p)}
                          onRemove={() => removeStaff(unit, i, p)}
                        />
                      ))}
                    </ul>
                  ) : (
                    <div className="st-empty"><Icon name="search" /><p>Heç kim topilmadi. Ism, lavozim yoki ilmiy darajani boşqaça yozib köring.</p></div>
                  )}
                </>
              ) : active && (
                <UnitPanel
                  unit={active}
                  tone={toneOf(active.id)}
                  tab={tab}
                  setTab={setTab}
                  siteUrl={siteUrl}
                  busy={busy}
                  onEdit={() => setModal({ type: 'unit', unit: active })}
                  onRemove={() => removeUnit(active)}
                  onAddStaff={() => setModal({ type: 'staff', unitId: active.id, unitTitle: active.title })}
                  onEditStaff={(i, p) => openStaff(active, i, p)}
                  onRemoveStaff={(i, p) => removeStaff(active, i, p)}
                  onMoveStaff={(i, p, d) => moveStaffTo(active.id, i, p.name, i + d)}
                  dragHandlers={(i, p) => ({
                    self: drag?.kind === 'staff' && drag.unitId === active.id && drag.index === i,
                    over: drag?.kind === 'staff' && drag.unitId === active.id && drag.index !== i && over === `staff:${i}`,
                    onStart: startDrag({ kind: 'staff', unitId: active.id, index: i, name: p.name }),
                    onEnd: endDrag,
                    onOver: drag?.kind === 'staff' && drag.unitId === active.id ? allowDrop(`staff:${i}`) : undefined,
                    onLeave: leave(`staff:${i}`),
                    onDrop: dropOnPerson(active, i),
                  })}
                />
              )}
            </section>
          </div>
        </>
      )}

      {modal?.type === 'unit' && (
        <UnitForm
          unit={modal.unit}
          onClose={() => setModal(null)}
          onSubmit={(values) => (modal.unit ? updateUnit(modal.unit.id, values) : addUnit(values))}
        />
      )}
      {modal?.type === 'staff' && (
        <StaffForm
          person={modal.person}
          unitTitle={modalUnitTitle}
          onClose={() => setModal(null)}
          onSubmit={(person) => (modal.person ? updateStaff(modal.unitId, modal.index, modal.person.name, person) : addStaff(modal.unitId, person))}
        />
      )}
    </div>
  );
}

function UnitPanel({ unit, tone, tab, setTab, siteUrl, busy, onEdit, onRemove, onAddStaff, onEditStaff, onRemoveStaff, onMoveStaff, dragHandlers }) {
  const staff = unit.staff ?? [];
  const duties = unit.duties ?? [];
  return (
    <>
      <header className={`st-panel__head st-tone--${tone}`}>
        <span className="st-panel__ic"><UnitGlyph icon={unit.icon} /></span>
        <div className="st-panel__title">
          <h2>{unit.title}</h2>
          <small>{staff.length} nafar xodim · {duties.length} ta vazifa</small>
        </div>
        <div className="st-panel__tools">
          <a className="a-iconbtn" href={`${siteUrl}/${SLUG}#${unit.id}`} target="_blank" rel="noopener noreferrer" aria-label={`${unit.title}: saytda köriş`} title="Saytda köriş"><Icon name="external" /></a>
          <button type="button" className="a-iconbtn" onClick={onEdit} aria-label={`${unit.title}: tahrirlaş`} title="Tahrirlaş"><Icon name="edit" /></button>
          <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={onRemove} aria-label={`${unit.title}: öçiriş`} title="Öçiriş"><Icon name="trash" /></button>
          <button type="button" className="a-btn a-btn--sm" onClick={onAddStaff}><Icon name="plus" />Xodim</button>
        </div>
      </header>

      <div className="st-seg" role="tablist" aria-label="Bölinma bölimlari">
        <button type="button" role="tab" aria-selected={tab === 'staff'} className={tab === 'staff' ? 'is-active' : ''} onClick={() => setTab('staff')}><Icon name="users" />Xodimlar<em>{staff.length}</em></button>
        <button type="button" role="tab" aria-selected={tab === 'duties'} className={tab === 'duties' ? 'is-active' : ''} onClick={() => setTab('duties')}><Icon name="list" />{unit.dutiesTitle || 'Asosiy vazifalar'}<em>{duties.length}</em></button>
      </div>

      {tab === 'staff' ? (
        <ul className="st-grid">
          {staff.map((p, i) => (
            <Person
              key={`${i}-${p.name}`}
              p={p}
              i={i}
              n={staff.length}
              drag={busy ? null : dragHandlers(i, p)}
              onEdit={() => onEditStaff(i, p)}
              onMove={busy ? null : (d) => onMoveStaff(i, p, d)}
              onRemove={() => onRemoveStaff(i, p)}
            />
          ))}
          <li className="st-add">
            <button type="button" onClick={onAddStaff}>
              <span><Icon name="plus" /></span>
              <b>Xodim qöşiş</b>
              <small>{staff.length ? 'Röyxat oxiriga qöşiladi' : 'Bu bölinmada hali xodim yöq'}</small>
            </button>
          </li>
        </ul>
      ) : duties.length ? (
        <>
          <ol className="st-duties">
            {duties.map((d, k) => <li key={`${k}-${d.slice(0, 20)}`}><span>{k + 1}</span><p>{d}</p></li>)}
          </ol>
          <div className="st-duties__foot"><button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={onEdit}><Icon name="edit" />Vazifalarni tahrirlaş</button></div>
        </>
      ) : (
        <div className="st-empty"><Icon name="list" /><p>Vazifalar hali kiritilmagan.</p><button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={onEdit}><Icon name="plus" />Vazifa qöşiş</button></div>
      )}
    </>
  );
}
