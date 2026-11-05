'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAdmin } from '@/components/AdminShell';
import { Field, Icon, LoadState, Modal, PageHead, Pagination, SaveButton, SearchBox, StatusBadge, Tabs, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';

const SIZE = 20;
const KINDS = { contact: 'Onlayn murojaat', corruption: 'Korrupsiya bo‘yicha' };
const PERSON = { jismoniy: 'Jismoniy shaxs', yuridik: 'Yuridik shaxs' };
const STATUSES = [
  ['new', 'Yangi'], ['in_progress', 'Ko‘rib chiqilmoqda'], ['done', 'Yakunlangan'], ['rejected', 'Rad etilgan'],
];

function AppealDetail({ appeal, onClose, onSaved }) {
  const { can } = useAdmin();
  const { toast, confirm } = useFeedback();
  const [status, setStatus] = useState(appeal.status);
  const [note, setNote] = useState(appeal.note);
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/appeals/${appeal.id}`, { method: 'PATCH', body: { status, note } });
      toast('Murojaat yangilandi');
      onSaved();
    } catch (err) {
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  const remove = async () => {
    const ok = await confirm({ title: 'Murojaatni o‘chirish', text: 'Murojaat butunlay o‘chiriladi va tiklab bo‘lmaydi.', action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/appeals/${appeal.id}`, { method: 'DELETE' });
      toast('Murojaat o‘chirildi');
      onSaved();
    } catch (err) { toast(err.message, 'err'); }
  };

  return (
    <Modal title={`Murojaat №${appeal.id}`} onClose={onClose}>
      <form className="a-appeal" onSubmit={save}>
        <dl>
          <div><dt>Turi</dt><dd>{KINDS[appeal.kind]}</dd></div>
          <div><dt>Kelib tushgan</dt><dd>{fmtDateTime(appeal.created_at)}</dd></div>
          <div><dt>FISh</dt><dd>{appeal.name}</dd></div>
          <div><dt>E-mail</dt><dd><a href={`mailto:${appeal.email}`} style={{ color: 'var(--primary)' }}>{appeal.email}</a></dd></div>
          {appeal.phone && <div><dt>Telefon</dt><dd><a href={`tel:${appeal.phone.replace(/[^\d+]/g, '')}`} style={{ color: 'var(--primary)' }}>{appeal.phone}</a></dd></div>}
          {appeal.person_type && <div><dt>Shaxs turi</dt><dd>{PERSON[appeal.person_type] ?? appeal.person_type}</dd></div>}
          {appeal.address && <div><dt>Manzil</dt><dd>{appeal.address}</dd></div>}
          {appeal.subject && <div><dt>Mavzu</dt><dd>{appeal.subject}</dd></div>}
        </dl>
        <div className="a-appeal__msg">{appeal.message}</div>
        <div className="a-stack">
          <Field label="Holat">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <Field label="Xodim izohi" hint="Faqat admin panelda ko‘rinadi">
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
        <div className="a-modal__foot">
          {can('users') && <button type="button" className="a-btn a-btn--dangerghost" style={{ marginRight: 'auto' }} onClick={remove}><Icon name="trash" />O‘chirish</button>}
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Yopish</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

export default function AppealsClient() {
  const sp = useSearchParams();
  const router = useRouter();
  const [kind, setKind] = useState('');
  const [status, setStatus] = useState(sp.get('status') ?? '');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const dq = useDebounced(q);
  const params = new URLSearchParams({ ...(kind && { kind }), ...(status && { status }), ...(dq && { q: dq }) });
  const { data, loading, error, reload } = useLoad(`/appeals?${new URLSearchParams({ page, size: SIZE, ...Object.fromEntries(params) })}`);

  // Boshqaruv panelidan ?id=5 bilan kelganda shu murojaat ochiladi
  const wantId = Number(sp.get('id')) || null;
  useEffect(() => {
    const hit = wantId && data?.items.find((a) => a.id === wantId);
    if (hit) setOpen(hit);
  }, [wantId, data]);

  const closeDetail = () => {
    setOpen(null);
    if (wantId) router.replace('/admin/murojaatlar');
  };

  const counts = data?.newCounts ?? {};
  return (
    <>
      <PageHead title="Murojaatlar" desc="Saytdagi “Onlayn murojaat” va korrupsiya bo‘yicha murojaat formalaridan kelganlar">
        <a className="a-btn a-btn--ghost" href={`/api/admin/appeals/export?${params}`}><Icon name="download" />CSV yuklab olish</a>
      </PageHead>

      <Tabs
        label="Murojaat turi"
        value={kind}
        onChange={(v) => { setKind(v); setPage(1); }}
        tabs={[
          { value: '', label: 'Barchasi' },
          { value: 'contact', label: 'Onlayn murojaat', count: counts.contact || undefined },
          { value: 'corruption', label: 'Korrupsiya bo‘yicha', count: counts.corruption || undefined },
        ]}
      />

      <section className="a-card">
        <div className="a-toolbar">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Ism, e-mail, telefon yoki matn bo‘yicha" />
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Holati bo‘yicha">
            <option value="">Barcha holatlar</option>
            {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          {data && <span className="a-toolbar__count">Topildi: {data.total}</span>}
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length} emptyText="Bu filtr bo‘yicha murojaat yo‘q">
          <div className="a-tablewrap">
            <table className="a-table">
              <thead><tr><th>№</th><th>Murojaatchi</th><th className="a-hide-sm">Turi</th><th>Holat</th><th className="a-hide-sm">Sana</th></tr></thead>
              <tbody>
                {data?.items.map((a) => (
                  <tr key={a.id}>
                    <td className="a-table__nowrap">{a.id}</td>
                    <td>
                      <button type="button" className="a-table__title" style={{ textAlign: 'left' }} onClick={() => setOpen(a)}>{a.name}</button>
                      <span className="a-table__sub">{a.subject ? `${a.subject}: ` : ''}{a.message}</span>
                    </td>
                    <td className="a-hide-sm a-table__nowrap">{KINDS[a.kind]}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td className="a-hide-sm a-table__nowrap">{fmtDateTime(a.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} size={SIZE} total={data?.total ?? 0} onChange={setPage} />
        </LoadState>
      </section>

      {open && (
        <AppealDetail
          key={open.id}
          appeal={open}
          onClose={closeDetail}
          onSaved={() => { closeDetail(); reload(); router.refresh(); }}
        />
      )}
    </>
  );
}
