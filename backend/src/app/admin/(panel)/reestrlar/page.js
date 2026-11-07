'use client';

import { useMemo, useState } from 'react';
import { Field, Icon, LoadState, Modal, PageHead, Pagination, SaveButton, SearchBox, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { decodeTableFile, parseTable } from '@/lib/table-text';

const SIZE = 20;

function RowForm({ reg, columns, row, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [cells, setCells] = useState(row?.cells ?? columns.map(() => ''));
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (row) await api(`/reestrlar/${row.id}`, { method: 'PUT', body: { cells } });
      else await api('/reestrlar', { method: 'POST', body: { kind: reg.kind, n: reg.n, cells } });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title={row ? 'Qatorni tahrirlash' : 'Yangi qator'} onClose={onClose}>
      <form className="a-stack" onSubmit={save} noValidate>
        {columns.map((c, i) => (
          <Field key={c || i} label={c || `${i + 1}-ustun`}>
            <input value={cells[i]} onChange={(e) => setCells((x) => x.map((v, n) => (n === i ? e.target.value : v)))} />
          </Field>
        ))}
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

/** Excel'dan nusxalab joylashtirish yoki CSV: avval ko'rib chiqiladi, keyin bitta tugma bilan bekor qilsa bo'ladi */
function BulkForm({ reg, columns, onClose, onChanged }) {
  const { toast } = useFeedback();
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const parsed = useMemo(() => parseTable(text, columns), [text, columns]);
  const ready = parsed.rows.length > 0 && parsed.bad.length === 0;

  const pickFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (/\.xlsx?$/i.test(file.name)) { toast('Excel faylni CSV sifatida saqlang yoki kataklarni nusxalab joylashtiring', 'err'); return; }
    if (file.size > 20 * 1024 * 1024) { toast('Fayl juda katta', 'err'); return; }
    setText(decodeTableFile(await file.arrayBuffer()));
  };

  const send = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api('/reestrlar/bulk', { method: 'POST', body: { kind: reg.kind, n: reg.n, rows: parsed.rows } });
      setResult(r);
      onChanged();
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const undo = async () => {
    setSaving(true);
    try {
      const r = await api(`/reestrlar/bulk?batch=${result.batch}`, { method: 'DELETE' });
      toast(`Bekor qilindi: ${r.removed} ta qator o‘chirildi`);
      onChanged();
      onClose();
    } catch (err) {
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  if (result) {
    return (
      <Modal title="Yuklandi" onClose={onClose} size="sm">
        <div className="a-stack">
          <p>Qo‘shildi: <b>{result.added}</b> ta qator. Takroriy, o‘tkazib yuborildi: <b>{result.duplicates}</b> ta.</p>
          <div className="a-modal__foot">
            {result.added > 0 && <button type="button" className="a-btn a-btn--ghost" onClick={undo} disabled={saving}><Icon name="restore" />Bekor qilish</button>}
            <button type="button" className="a-btn" onClick={onClose}>Yopish</button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Ko‘p qator qo‘shish" onClose={onClose}>
      <form className="a-stack" onSubmit={send} noValidate>
        <p>Excel’da kataklarni belgilab nusxalang va shu yerga joylashtiring yoki CSV faylni tanlang. Ustunlar tartibi: <b>{columns.map((c, i) => c || `${i + 1}-ustun`).join(' · ')}</b></p>
        <Field label="Qatorlar">
          <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </Field>
        <Field label="Yoki CSV fayl">
          <input type="file" accept=".csv,.tsv,.txt,text/csv" onChange={pickFile} />
        </Field>
        {text.trim() && (
          <div role="status" className="a-stack">
            <p>Topildi: <b>{parsed.rows.length}</b> ta qator{parsed.skippedHeader ? ' (sarlavha qatori tashlab ketildi)' : ''}.</p>
            {parsed.bad.length > 0 && (
              <p className="a-field is-invalid"><Icon name="alert" /> {columns.length} ta ustun kutilgan, mos kelmagan qatorlar: {parsed.bad.slice(0, 15).join(', ')}{parsed.bad.length > 15 ? ` va yana ${parsed.bad.length - 15} ta` : ''}. Ularni tuzating.</p>
            )}
            {parsed.rows.length > 0 && (
              <div className="a-tablewrap">
                <table className="a-table">
                  <thead><tr>{columns.map((c, i) => <th key={c || i}>{c}</th>)}</tr></thead>
                  <tbody>{parsed.rows.slice(0, 5).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
            {parsed.rows.length > 5 && <small>Dastlabki 5 tasi ko‘rsatilgan.</small>}
          </div>
        )}
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
          <SaveButton saving={saving} disabled={saving || !ready} icon="upload">{ready ? `${parsed.rows.length} ta qatorni qo‘shish` : 'Qo‘shish'}</SaveButton>
        </div>
      </form>
    </Modal>
  );
}

export default function ReestrlarPage() {
  const { toast, confirm } = useFeedback();
  const { data: cat, loading: catLoading, error: catError, reload: catReload } = useLoad('/reestrlar');
  const [key, setKey] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [bulk, setBulk] = useState(false);
  const dq = useDebounced(q);

  const catalog = cat?.catalog ?? [];
  const reg = catalog.find((r) => `${r.kind}/${r.n}` === key) ?? catalog.find((r) => r.rows > 0) ?? catalog[0];
  const path = reg ? `/reestrlar?${new URLSearchParams({ kind: reg.kind, n: reg.n, page, size: SIZE, ...(dq && { q: dq }) })}` : null;
  const { data, loading, error, reload } = useLoad(path);

  const remove = async (row) => {
    const ok = await confirm({ title: 'Qatorni o‘chirish', text: `“${row.cells.join(' · ').slice(0, 160)}” reestrdan o‘chiriladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/reestrlar/${row.id}`, { method: 'DELETE' });
      toast('O‘chirildi');
      reload();
      catReload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <PageHead title="Davlat xizmatlari reestrlari" desc="Ilmiy daraja, unvon va nostrifikatsiya reestrlari: qator qo‘shish, tahrirlash va o‘chirish">
        {data && <button type="button" className="a-btn a-btn--ghost" onClick={() => setBulk(true)}><Icon name="upload" />Ko‘p qator qo‘shish</button>}
        {data && <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />Yangi qator</button>}
      </PageHead>

      <section className="a-card">
        <LoadState loading={catLoading} error={catError} onRetry={catReload} empty={!catalog.length} emptyText="Reestrlar hali ko‘chirilmagan (npm run mirror)">
          <div className="a-toolbar">
            <Field label="Reestr">
              <select value={reg ? `${reg.kind}/${reg.n}` : ''} onChange={(e) => { setKey(e.target.value); setPage(1); setQ(''); }}>
                {catalog.map((r) => <option key={`${r.kind}/${r.n}`} value={`${r.kind}/${r.n}`}>{r.title} ({r.rows})</option>)}
              </select>
            </Field>
            <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Reestrdan qidirish" />
            {data && <span className="a-toolbar__count">Topildi: {data.total}</span>}
          </div>
          <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.rows?.length}>
            <div className="a-tablewrap">
              <table className="a-table">
                <thead><tr>{data?.columns.map((c, i) => <th key={c || i}>{c}</th>)}<th /></tr></thead>
                <tbody>
                  {data?.rows.map((r) => (
                    <tr key={r.id}>
                      {r.cells.map((c, i) => <td key={i}>{c}</td>)}
                      <td className="a-table__actions">
                        <button type="button" className="a-iconbtn" onClick={() => setEditing(r)} aria-label="Tahrirlash"><Icon name="edit" /></button>
                        <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(r)} aria-label="O‘chirish"><Icon name="trash" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} size={SIZE} total={data?.total ?? 0} onChange={setPage} />
          </LoadState>
        </LoadState>
      </section>

      {bulk && data && (
        <BulkForm reg={reg} columns={data.columns} onClose={() => setBulk(false)} onChanged={() => { reload(); catReload(); }} />
      )}
      {editing && data && (
        <RowForm
          reg={reg}
          columns={data.columns}
          row={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); catReload(); }}
        />
      )}
    </>
  );
}
