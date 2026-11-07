'use client';

// Tarkibiy tuzilma: bo'linmalar va xodimlar. Ma'lumot "tarkibiy-tuzilma" sahifasining unit bloklarida turadi,
// shuning uchun o'zgarishlar tarixi va sayt ko'rinishi umumiy sahifa tizimi bilan bir xil ishlaydi.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAdmin } from '@/components/AdminShell';
import { FileField } from '@/components/MediaPicker';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, StatusBadge, api, useFeedback } from '@/components/ui';
import { assetUrl, slugify } from '@/lib/format';

const SLUG = 'tarkibiy-tuzilma';
const PATH = `/pages/${SLUG}`;

// Saytdagi ikonka nomlari (src/components/Icon.jsx)
const UNIT_ICONS = [
  ['users', 'Odamlar'], ['clipboard', 'Hujjatlar'], ['chart', 'Tahlil'], ['scale', 'Huquq'], ['database', 'Hisob-kitob'], ['building', 'Tashkilot'],
  ['book', 'Kitob'], ['shield', 'Himoya'], ['gear', 'Texnik'], ['laptop', 'Kompyuter'], ['globe', 'Xalqaro'], ['award', 'Mukofot'],
];

const unitsOf = (data) => (data?.blocks ?? []).filter((b) => b.type === 'unit');
const toLines = (list) => (list ?? []).join('\n');
const fromLines = (text) => text.split('\n').map((t) => t.trim()).filter(Boolean);

function findUnit(data, id) {
  const unit = unitsOf(data).find((u) => u.id === id);
  if (!unit) throw new Error('Bo‘linma topilmadi. Sahifani yangilab, qayta urinib ko‘ring.');
  return unit;
}

/** Xodimni bo'linma ichidan topadi: oraliqda boshqa admin ro'yxatni o'zgartirgan bo'lsa, boshqa odam ustiga yozilmasin */
function findStaffIndex(unit, index, name) {
  if (unit.staff?.[index]?.name !== name) throw new Error('Ro‘yxat boshqa joyda o‘zgargan. Sahifani yangilab, qayta urinib ko‘ring.');
  return index;
}

function uniqueId(title, data) {
  const base = slugify(title) || 'bolim';
  const used = new Set((data.blocks ?? []).map((b) => b.id));
  let id = base;
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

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
  const icons = UNIT_ICONS.some(([v]) => v === form.icon) ? UNIT_ICONS : [[form.icon, form.icon], ...UNIT_ICONS];

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setInvalid(true); return; }
    setSaving(true);
    const ok = await onSubmit({ title: form.title.trim(), icon: form.icon, dutiesTitle: form.dutiesTitle.trim(), duties: fromLines(form.duties) });
    if (!ok) setSaving(false);
  };

  return (
    <Modal title={unit ? 'Bo‘linmani tahrirlash' : 'Yangi bo‘linma'} onClose={onClose}>
      <form className="a-stack" onSubmit={save} noValidate>
        <div className="a-grid">
          <Field label="Bo‘linma nomi" required error={invalid}><input value={form.title} autoFocus onChange={(e) => { setInvalid(false); set('title')(e); }} placeholder="Masalan: Kadrlar bo‘limi" /></Field>
          <Field label="Ikonka">
            <select value={form.icon} onChange={set('icon')}>
              {icons.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Vazifalar sarlavhasi"><input value={form.dutiesTitle} onChange={set('dutiesTitle')} /></Field>
        <Field label="Asosiy vazifalar" hint="Har bir vazifani alohida qatorga yozing"><textarea rows={10} value={form.duties} onChange={set('duties')} /></Field>
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

function StaffForm({ person, onClose, onSubmit }) {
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

  return (
    <Modal title={person ? 'Xodimni tahrirlash' : 'Yangi xodim'} onClose={onClose}>
      <form className="a-stack" onSubmit={save} noValidate>
        <div className="a-grid">
          <Field label="F.I.Sh." required error={errors.name}><input value={form.name} autoFocus onChange={set('name')} /></Field>
          <Field label="Lavozimi" required error={errors.role}><input value={form.role} onChange={set('role')} /></Field>
          <Field label="Ilmiy darajasi"><input value={form.degree} onChange={set('degree')} /></Field>
          <Field label="Telefon"><input type="tel" value={form.phone} onChange={set('phone')} placeholder="(71) 233-11-43" /></Field>
          <Field label="E-mail" error={errors.email}><input type="email" value={form.email} onChange={set('email')} /></Field>
        </div>
        <Field label="Rasm" hint="Tik (3:4) rasm kartada eng yaxshi ko‘rinadi"><FileField value={form.photo} onChange={set('photo')} /></Field>
        <Field label="Biografiya" hint="Har bir xatboshini alohida qatorga yozing"><textarea rows={6} value={form.bio} onChange={set('bio')} /></Field>
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

function Person({ p, i, n, onEdit, onMove, onRemove }) {
  const contacts = [p.phone, p.email].filter(Boolean).join(' · ');
  return (
    <li className="a-person">
      <span className="a-person__photo" aria-hidden="true">
        {p.photo ? <img src={assetUrl(p.photo)} alt="" loading="lazy" /> : <Icon name="user" />}
      </span>
      <div className="a-person__main">
        <b>{p.name}</b>
        <small>{p.role}</small>
        {contacts && <small>{contacts}</small>}
      </div>
      <div className="a-unit__tools">
        <button type="button" className="a-iconbtn" disabled={i === 0} onClick={() => onMove(-1)} aria-label={`${p.name}: yuqoriga`}><Icon name="up" /></button>
        <button type="button" className="a-iconbtn" disabled={i === n - 1} onClick={() => onMove(1)} aria-label={`${p.name}: pastga`}><Icon name="down" /></button>
        <button type="button" className="a-iconbtn" onClick={onEdit} aria-label={`${p.name}: tahrirlash`}><Icon name="edit" /></button>
        <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={onRemove} aria-label={`${p.name}: o‘chirish`}><Icon name="trash" /></button>
      </div>
    </li>
  );
}

export default function StructurePage() {
  const { siteUrl } = useAdmin();
  const { toast, confirm } = useFeedback();
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);

  const load = useCallback(() => {
    setError('');
    return api(PATH).then(setPage).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  /** Har o'zgarish eng yangi holat ustiga qo'llanadi: boshqa adminning ishi ustidan yozilmasin */
  const commit = async (change, message) => {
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
    }
  };

  const units = unitsOf(page?.data);

  const addUnit = (values) => commit((data) => {
    data.blocks.push({ type: 'unit', id: uniqueId(values.title, data), ...values, staff: [] });
  }, 'Bo‘linma qo‘shildi');

  const updateUnit = (id, values) => commit((data) => {
    const unit = findUnit(data, id);
    // Tezkor havolada alohida qisqa nom bo'lishi mumkin: faqat nom yoki ikonka o'zgarganda yangilanadi
    const nav = data.blocks.find((b) => b.type === 'unitnav')?.items?.find((it) => it.id === id);
    if (nav && values.title !== unit.title) nav.title = values.title;
    if (nav && values.icon !== unit.icon) nav.icon = values.icon;
    Object.assign(unit, values);
  }, 'Bo‘linma saqlandi');

  const removeUnit = async (unit) => {
    const count = unit.staff?.length ?? 0;
    const ok = await confirm({
      title: 'Bo‘linmani o‘chirish',
      text: `“${unit.title}” bo‘linmasi${count ? ` va undagi ${count} nafar xodim` : ''} saytdan o‘chiriladi. Kerak bo‘lsa, Sahifalar bo‘limidagi o‘zgarishlar tarixidan tiklash mumkin.`,
      action: 'O‘chirish',
      danger: true,
    });
    if (!ok) return;
    commit((data) => {
      findUnit(data, unit.id);
      data.blocks = data.blocks.filter((b) => !(b.type === 'unit' && b.id === unit.id));
      const nav = data.blocks.find((b) => b.type === 'unitnav');
      if (nav?.items) nav.items = nav.items.filter((it) => it.id !== unit.id);
    }, 'Bo‘linma o‘chirildi');
  };

  const moveUnit = (id, d) => commit((data) => {
    const list = unitsOf(data);
    const at = list.findIndex((u) => u.id === id);
    if (at < 0 || !list[at + d]) throw new Error('Ro‘yxat boshqa joyda o‘zgargan. Sahifani yangilab, qayta urinib ko‘ring.');
    const a = data.blocks.indexOf(list[at]);
    const b = data.blocks.indexOf(list[at + d]);
    [data.blocks[a], data.blocks[b]] = [data.blocks[b], data.blocks[a]];
  }, 'Tartib saqlandi');

  const addStaff = (unitId, person) => commit((data) => {
    const unit = findUnit(data, unitId);
    unit.staff = [...(unit.staff ?? []), person];
  }, 'Xodim qo‘shildi');

  const updateStaff = (unitId, i, name, person) => commit((data) => {
    const unit = findUnit(data, unitId);
    unit.staff[findStaffIndex(unit, i, name)] = person;
  }, 'Xodim saqlandi');

  const removeStaff = async (unit, i, p) => {
    const ok = await confirm({ title: 'Xodimni o‘chirish', text: `${p.name} “${unit.title}” bo‘linmasidan o‘chiriladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    commit((data) => {
      const u = findUnit(data, unit.id);
      u.staff.splice(findStaffIndex(u, i, p.name), 1);
    }, 'Xodim o‘chirildi');
  };

  const moveStaff = (unitId, i, name, d) => commit((data) => {
    const unit = findUnit(data, unitId);
    findStaffIndex(unit, i, name);
    if (!unit.staff[i + d]) throw new Error('Ro‘yxat boshqa joyda o‘zgargan. Sahifani yangilab, qayta urinib ko‘ring.');
    [unit.staff[i], unit.staff[i + d]] = [unit.staff[i + d], unit.staff[i]];
  }, 'Tartib saqlandi');

  return (
    <>
      <PageHead title="Tarkibiy tuzilma" desc="Bo‘linmalar, ularning xodimlari va asosiy vazifalari. O‘zgarish saqlangach saytda ko‘rinadi.">
        <a className="a-btn a-btn--ghost" href={`${siteUrl}/${SLUG}`} target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda ko‘rish</a>
        <Link className="a-btn a-btn--ghost" href={`/admin/sahifalar/${SLUG}`}><Icon name="pages" />Sarlavha va raqamlar</Link>
        <button type="button" className="a-btn" disabled={!page} onClick={() => setModal({ type: 'unit' })}><Icon name="plus" />Yangi bo‘linma</button>
      </PageHead>

      {page?.status === 'draft' && (
        <p className="a-meta" role="status" style={{ marginBottom: 14 }}><StatusBadge status="draft" /> Sahifa qoralama holatida va saytda ko‘rinmaydi.</p>
      )}

      {!page || !units.length ? (
        <section className="a-card">
          <LoadState loading={!page && !error} error={error} onRetry={load} empty emptyText="Hali bo‘linma yo‘q. “Yangi bo‘linma” tugmasini bosing." />
        </section>
      ) : (
        <div className="a-units">
          {units.map((unit, u) => {
            const staff = unit.staff ?? [];
            return (
              <section className="a-card" key={unit.id} aria-label={unit.title}>
                <header className="a-unit__head">
                  <div className="a-unit__title">
                    <h2>{unit.title}</h2>
                    <small>{staff.length} nafar xodim · {unit.duties?.length ?? 0} ta vazifa</small>
                  </div>
                  <div className="a-unit__tools">
                    <button type="button" className="a-iconbtn" disabled={u === 0} onClick={() => moveUnit(unit.id, -1)} aria-label={`${unit.title}: yuqoriga`}><Icon name="up" /></button>
                    <button type="button" className="a-iconbtn" disabled={u === units.length - 1} onClick={() => moveUnit(unit.id, 1)} aria-label={`${unit.title}: pastga`}><Icon name="down" /></button>
                    <button type="button" className="a-iconbtn" onClick={() => setModal({ type: 'unit', unit })} aria-label={`${unit.title}: tahrirlash`}><Icon name="edit" /></button>
                    <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => removeUnit(unit)} aria-label={`${unit.title}: o‘chirish`}><Icon name="trash" /></button>
                  </div>
                </header>
                {staff.length ? (
                  <ul>
                    {staff.map((p, i) => (
                      <Person
                        key={`${i}-${p.name}`}
                        p={p}
                        i={i}
                        n={staff.length}
                        onEdit={() => setModal({ type: 'staff', unitId: unit.id, index: i, person: p })}
                        onMove={(d) => moveStaff(unit.id, i, p.name, d)}
                        onRemove={() => removeStaff(unit, i, p)}
                      />
                    ))}
                  </ul>
                ) : <p className="a-unit__empty">Bu bo‘linmada hali xodim yo‘q.</p>}
                <div className="a-unit__foot">
                  <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => setModal({ type: 'staff', unitId: unit.id })}><Icon name="plus" />Xodim qo‘shish</button>
                </div>
              </section>
            );
          })}
        </div>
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
          onClose={() => setModal(null)}
          onSubmit={(person) => (modal.person ? updateStaff(modal.unitId, modal.index, modal.person.name, person) : addStaff(modal.unitId, person))}
        />
      )}
    </>
  );
}
