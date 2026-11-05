'use client';

import { useCallback, useRef, useState } from 'react';
import { Icon, Modal, Pagination, LoadState, SearchBox, api, useDebounced, useFeedback, useLoad } from './ui';
import { assetUrl, fmtSize } from '@/lib/format';

export const KIND_ICON = { image: 'image', document: 'file', video: 'video', audio: 'audio' };

/** Fayl yuklash zonasi: tanlash yoki sudrab tashlash */
export function DropZone({ onUploaded, accept, multiple = true }) {
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(0);
  const [over, setOver] = useState(false);
  const input = useRef(null);

  const upload = useCallback(async (list) => {
    const files = [...list];
    setBusy(files.length);
    for (const file of files) {
      const form = new FormData();
      form.append('file', file);
      try {
        onUploaded?.(await api('/files', { method: 'POST', form }));
      } catch (e) {
        toast(`${file.name}: ${e.message}`, 'err');
      }
      setBusy((n) => n - 1);
    }
    if (input.current) input.current.value = '';
  }, [onUploaded, toast]);

  return (
    <label
      className={`a-drop${over ? ' is-over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) upload(e.dataTransfer.files); }}
    >
      <input ref={input} type="file" accept={accept} multiple={multiple} onChange={(e) => e.target.files.length && upload(e.target.files)} />
      <Icon name={busy ? 'spin' : 'upload'} spin={Boolean(busy)} />
      <span>{busy ? `Yuklanmoqda (${busy})…` : 'Fayl tanlang yoki shu yerga tashlang (50 MB gacha)'}</span>
    </label>
  );
}

/** Fayllar kutubxonasidan tanlash oynasi */
export function PickerModal({ kind, onPick, onClose }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounced(q);
  const params = new URLSearchParams({ page, size: 16, ...(kind ? { kind } : {}), ...(dq ? { q: dq } : {}) });
  const { data, loading, error, reload } = useLoad(`/files?${params}`);
  const accept = kind === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : kind === 'video' ? 'video/mp4' : kind === 'audio' ? 'audio/mpeg' : undefined;

  return (
    <Modal title="Faylni tanlash" onClose={onClose} size="lg">
      <div style={{ margin: '-18px' }}>
        <DropZone accept={accept} multiple={false} onUploaded={(f) => onPick(f.url, f)} />
        <div className="a-toolbar" style={{ borderBottom: 0 }}>
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Fayl nomi bo‘yicha qidirish" />
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length} emptyText="Kutubxonada mos fayl yo‘q. Yuqoridan yuklang.">
          <div className="a-files">
            {data?.items.map((f) => (
              <button type="button" key={f.id} className="a-fcard a-fcard--pick" onClick={() => onPick(f.url, f)}>
                <span className="a-fcard__media">
                  {f.kind === 'image' ? <img src={f.url} alt="" loading="lazy" /> : <Icon name={KIND_ICON[f.kind] ?? 'file'} />}
                </span>
                <span className="a-fcard__body"><b>{f.name}</b><small>{fmtSize(f.size)}</small></span>
              </button>
            ))}
          </div>
          <Pagination page={page} size={16} total={data?.total ?? 0} onChange={setPage} />
        </LoadState>
      </div>
    </Modal>
  );
}

/** Manzil maydoni + "Tanlash" tugmasi (kutubxonadan yoki yuklab) */
export function FileField({ id, value, onChange, kind = 'image', placeholder, 'aria-invalid': invalid }) {
  const [open, setOpen] = useState(false);
  const isImage = kind === 'image';
  return (
    <div className="a-filefield">
      {isImage && value && <img className="a-filefield__preview" src={assetUrl(value)} alt="" />}
      <input
        id={id}
        className="a-input"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? (isImage ? '/uploads/rasm.jpg yoki https://…' : '/uploads/fayl.pdf yoki https://…')}
        aria-invalid={invalid}
      />
      <button type="button" className="a-btn a-btn--ghost" onClick={() => setOpen(true)}><Icon name="upload" />Tanlash</button>
      {open && <PickerModal kind={kind} onClose={() => setOpen(false)} onPick={(url) => { onChange(url); setOpen(false); }} />}
    </div>
  );
}

/** Rasmlar to'plami (galereya) */
export function GalleryField({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="a-gallery">
      {value.map((src, i) => (
        <div className="a-gallery__item" key={`${src}-${i}`}>
          <img src={assetUrl(src)} alt="" loading="lazy" />
          <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label={`${i + 1}-rasmni olib tashlash`}><Icon name="close" /></button>
        </div>
      ))}
      <button type="button" className="a-gallery__add" onClick={() => setOpen(true)}>
        <span><Icon name="plus" /> Rasm qo‘shish</span>
      </button>
      {open && <PickerModal kind="image" onClose={() => setOpen(false)} onPick={(url) => { onChange([...value, url]); setOpen(false); }} />}
    </div>
  );
}
