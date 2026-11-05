'use client';

import { useState } from 'react';
import { DropZone, KIND_ICON } from '@/components/MediaPicker';
import { Icon, LoadState, PageHead, Pagination, SearchBox, Tabs, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtSize } from '@/lib/format';

const SIZE = 24;
const KINDS = [
  { value: '', label: 'Barchasi' },
  { value: 'image', label: 'Rasmlar', icon: 'image' },
  { value: 'document', label: 'Hujjatlar', icon: 'file' },
  { value: 'video', label: 'Video', icon: 'video' },
  { value: 'audio', label: 'Audio', icon: 'audio' },
];

export default function FilesPage() {
  const { toast, confirm } = useFeedback();
  const [kind, setKind] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useLoad(`/files?${new URLSearchParams({ page, size: SIZE, ...(kind && { kind }), ...(dq && { q: dq }) })}`);

  const copy = async (f) => {
    try {
      await navigator.clipboard.writeText(f.url);
      toast('Manzil nusxalandi');
    } catch {
      toast(f.url);
    }
  };

  const remove = async (f) => {
    const ok = await confirm({ title: 'Faylni o‘chirish', text: `“${f.name}” butunlay o‘chiriladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/files/${f.id}`, { method: 'DELETE' });
      toast('Fayl o‘chirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <PageHead title="Fayllar" desc="Rasm va hujjatlar kutubxonasi. Yuklangan fayllarni yangilik va sahifalarda ishlatish mumkin." />
      <Tabs label="Fayl turi" value={kind} onChange={(v) => { setKind(v); setPage(1); }} tabs={KINDS} />
      <section className="a-card">
        <DropZone onUploaded={(f) => { toast(`Yuklandi: ${f.name}`); reload(); }} />
        <div className="a-toolbar" style={{ borderBottom: 0 }}>
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Fayl nomi bo‘yicha qidirish" />
          {data && <span className="a-toolbar__count">Jami: {data.total}</span>}
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length} emptyText="Hozircha fayl yuklanmagan">
          <div className="a-files">
            {data?.items.map((f) => (
              <article key={f.id} className="a-fcard">
                <a className="a-fcard__media" href={f.url} target="_blank" rel="noopener noreferrer" aria-label={`${f.name} ni ochish`}>
                  {f.kind === 'image' ? <img src={f.url} alt="" loading="lazy" /> : <Icon name={KIND_ICON[f.kind] ?? 'file'} />}
                </a>
                <div className="a-fcard__body"><b title={f.name}>{f.name}</b><small>{fmtSize(f.size)}</small></div>
                <div className="a-fcard__foot">
                  <button type="button" className="a-iconbtn" onClick={() => copy(f)} aria-label="Manzilni nusxalash" title="Manzilni nusxalash"><Icon name="copy" /></button>
                  <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(f)} aria-label="O‘chirish" title="O‘chirish"><Icon name="trash" /></button>
                </div>
              </article>
            ))}
          </div>
          <Pagination page={page} size={SIZE} total={data?.total ?? 0} onChange={setPage} />
        </LoadState>
      </section>
    </>
  );
}
