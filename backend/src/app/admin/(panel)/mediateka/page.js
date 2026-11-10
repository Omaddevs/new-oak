'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Image as ImageIcon, MonitorPlay as Youtube, Music, Play, Pause, Video } from 'lucide-react';
import { FileField } from '@/components/MediaPicker';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, StatusBadge, api, useFeedback, useLoad } from '@/components/ui';
import { assetUrl, todayIso } from '@/lib/format';
import './media.css';

const TABS = [
  { value: 'video', label: 'Video', desc: 'YouTube yoki MP4', Glyph: Video },
  { value: 'audio', label: 'Audio', desc: 'MP3 yozuvlar', Glyph: Music },
  { value: 'photo', label: 'Foto', desc: 'Yangiliklardan avtomatik', Glyph: ImageIcon },
];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const dayLabel = (iso) => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return `${d}-${MONTHS[m - 1]}, ${y}`; };

/** Saytdagi qoida bilan bir xil (src/data/media.js): to'liq havola yoki 11 belgili ID */
const youtubeId = (v) => {
  if (!v) return null;
  const m = String(v).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(String(v).trim()) ? String(v).trim() : null;
};
const ytThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const fmtTime = (s) => {
  if (!Number.isFinite(s) || s <= 0) return '';
  const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const sec = Math.floor(s % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
};
const coverOf = (m) => (m.poster ? assetUrl(m.poster) : youtubeId(m.youtube) ? ytThumb(youtubeId(m.youtube)) : '');

/* ---------- Forma ---------- */
function MediaForm({ item, kind, preset, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({
    kind, status: 'published', title: '', date: todayIso(), youtube: '', src: '', poster: '', duration: '',
    ...Object.fromEntries(Object.entries(item ?? {}).map(([k, v]) => [k, v ?? ''])),
  });
  const video = form.kind === 'video';
  const [source, setSource] = useState(video ? (item ? (item.youtube ? 'youtube' : 'file') : preset ?? 'youtube') : 'file');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [detected, setDetected] = useState('');
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
    setErrors((e) => ({ ...e, [k]: false }));
  };

  // Fayl tanlanganda davomiylik o'zi aniqlanadi (maydon bo'sh bo'lsa)
  useEffect(() => {
    if (source !== 'file' || !form.src) { setDetected(''); return undefined; }
    const el = document.createElement(video ? 'video' : 'audio');
    el.preload = 'metadata';
    const done = () => {
      const t = fmtTime(el.duration);
      setDetected(t);
      if (t) setForm((f) => (f.duration ? f : { ...f, duration: t }));
    };
    el.addEventListener('loadedmetadata', done);
    el.src = assetUrl(form.src);
    return () => { el.removeEventListener('loadedmetadata', done); el.removeAttribute('src'); el.load(); };
  }, [form.src, source, video]);

  const yt = youtubeId(form.youtube);
  const save = async (e) => {
    e.preventDefault();
    if (video && source === 'youtube' && !yt) { setErrors({ youtube: true }); toast('YouTube havolasi notöğri', 'err'); return; }
    setSaving(true);
    const body = { ...form, ...(video && (source === 'youtube' ? { src: '' } : { youtube: '' })) };
    try {
      if (item) await api(`/media/${item.id}`, { method: 'PUT', body });
      else await api('/media', { method: 'POST', body });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  const cover = form.poster ? assetUrl(form.poster) : (source === 'youtube' && yt ? ytThumb(yt) : '');
  return (
    <Modal title={`${item ? 'Tahrirlaş' : 'Yangi'}: ${video ? 'video' : 'audio'}`} onClose={onClose} size="lg">
      <form className="md-form" onSubmit={save} noValidate>
        <aside className="md-form__preview">
          <span className="md-label">Saytda şunday körinadi</span>
          {video ? (
            <div className="md-form__screen">
              {source === 'file' && form.src && !form.poster
                ? <video src={assetUrl(form.src)} controls preload="metadata" />
                : cover ? <img src={cover} alt="" /> : <span className="md-form__placeholder"><Video size={34} aria-hidden="true" /><small>{source === 'youtube' ? 'YouTube havolasini kiriting' : 'Video faylni tanlang'}</small></span>}
              {cover && <span className="md-play" aria-hidden="true"><Play size={22} fill="currentColor" /></span>}
              {form.duration && <span className="md-dur">{form.duration}</span>}
            </div>
          ) : (
            <div className="md-form__wave">
              <span className="md-form__disc"><Music size={26} aria-hidden="true" /></span>
              {form.src ? <audio src={assetUrl(form.src)} controls preload="metadata" /> : <small>MP3 faylni tanlang</small>}
            </div>
          )}
          <b className="md-form__title">{form.title.trim() || 'Sarlavha'}</b>
          <small className="md-form__meta">{dayLabel(form.date)}{form.duration ? ` · ${form.duration}` : ''}{form.status === 'draft' ? ' · qoralama' : ''}</small>
          {video && source === 'youtube' && form.youtube && (
            <span className={`md-check${yt ? ' is-ok' : ''}`}><Icon name={yt ? 'done' : 'alert'} />{yt ? `Video ID: ${yt}` : 'Havoladan video aniqlanmadi'}</span>
          )}
          {detected && <span className="md-check is-ok"><Icon name="clock" />Fayl davomiyligi: {detected}</span>}
        </aside>

        <div className="md-form__fields">
          <Field label="Sarlavha" required error={errors.title}><input value={form.title} onChange={set('title')} autoFocus placeholder={video ? 'Masalan: OAK Rayosati majlisi' : 'Masalan: Radio suhbat'} /></Field>
          {video && (
            <div className="a-field">
              <span className="md-label md-label--field">Manba</span>
              <div className="md-toggle" role="radiogroup" aria-label="Video manbasi">
                <button type="button" role="radio" aria-checked={source === 'youtube'} className={source === 'youtube' ? 'is-active' : ''} onClick={() => setSource('youtube')}><Youtube size={16} aria-hidden="true" />YouTube havola</button>
                <button type="button" role="radio" aria-checked={source === 'file'} className={source === 'file' ? 'is-active' : ''} onClick={() => setSource('file')}><Icon name="upload" />MP4 fayl</button>
              </div>
            </div>
          )}
          {video && source === 'youtube' ? (
            <Field label="YouTube havolasi" required error={errors.youtube || errors.src} hint="Töliq havola (youtu.be/…, youtube.com/watch?v=…) yoki 11 belgili video ID">
              <input value={form.youtube} onChange={set('youtube')} placeholder="https://youtu.be/…" inputMode="url" />
            </Field>
          ) : (
            <Field label={video ? 'Video fayl (MP4)' : 'Audio fayl (MP3)'} required error={errors.src}>
              <FileField kind={video ? 'video' : 'audio'} value={form.src} onChange={set('src')} />
            </Field>
          )}
          {video && <Field label="Muqova rasmi" hint={source === 'youtube' ? 'Böş qolsa, YouTube muqovasi işlatiladi' : '16:9 rasm kartada eng yaxşi körinadi'}><FileField value={form.poster} onChange={set('poster')} /></Field>}
          <div className="md-form__row">
            <Field label="Sana" required error={errors.date}><input type="date" value={form.date} onChange={set('date')} /></Field>
            <Field label="Davomiyligi" hint={detected ? 'Fayldan aniqlandi' : 'Masalan: 12:05'}><input value={form.duration} onChange={set('duration')} placeholder="0:00" /></Field>
          </div>
          <div className="a-field">
            <span className="md-label md-label--field">Holat</span>
            <div className="md-toggle" role="radiogroup" aria-label="Holat">
              {[['published', 'E’lon qilingan', 'done'], ['draft', 'Qoralama', 'draft']].map(([v, l, ic]) => (
                <button key={v} type="button" role="radio" aria-checked={form.status === v} className={form.status === v ? 'is-active' : ''} onClick={() => set('status')(v)}><Icon name={ic} />{l}</button>
              ))}
            </div>
          </div>
          <div className="a-modal__foot">
            <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
            <SaveButton saving={saving} />
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Video ko'rish ---------- */
function VideoPreview({ m, onClose, onEdit }) {
  const yt = youtubeId(m.youtube);
  return (
    <Modal title={m.title} onClose={onClose} size="lg">
      <div className="md-view">
        <div className="md-view__screen">
          {m.src && !yt ? <video src={assetUrl(m.src)} poster={m.poster ? assetUrl(m.poster) : undefined} controls autoPlay /> : (
            <a href={`https://www.youtube.com/watch?v=${yt}`} target="_blank" rel="noopener noreferrer" className="md-view__yt">
              <img src={coverOf(m)} alt="" />
              <span className="md-play md-play--lg"><Play size={30} fill="currentColor" aria-hidden="true" /></span>
              <em><Youtube size={16} aria-hidden="true" />YouTube’da oçiş</em>
            </a>
          )}
        </div>
        <div className="md-view__foot">
          <span>{dayLabel(m.date)}{m.duration ? ` · ${m.duration}` : ''}</span>
          <StatusBadge status={m.status} />
          <button type="button" className="a-btn a-btn--sm" onClick={onEdit}><Icon name="edit" />Tahrirlaş</button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------- Bo'limlar ---------- */
function Empty({ kind, onAdd }) {
  const video = kind === 'video';
  return (
    <div className="md-empty">
      <div className="md-empty__art" aria-hidden="true">
        <span className="md-empty__card md-empty__card--a" />
        <span className="md-empty__card md-empty__card--b" />
        <span className="md-empty__icon">{video ? <Video size={30} /> : <Music size={30} />}</span>
      </div>
      <h2>{video ? 'Birinçi videoni qöşing' : 'Birinçi audioni qöşing'}</h2>
      <p>{video ? 'Videolar saytdagi “Mediateka → Video” bölimida çiqadi. YouTube havolasi yetarli: muqova özi olinadi.' : 'Audio yozuvlar saytdagi “Mediateka → Audio” bölimida pleyer bilan çiqadi.'}</p>
      <div className="md-empty__actions">
        {video ? (
          <>
            <button type="button" className="md-quick" onClick={() => onAdd('youtube')}><span className="md-quick__ic md-quick__ic--yt"><Youtube size={20} aria-hidden="true" /></span><b>YouTube havolasi</b><small>Havolani joylaştiring</small></button>
            <button type="button" className="md-quick" onClick={() => onAdd('file')}><span className="md-quick__ic"><Icon name="upload" /></span><b>MP4 fayl</b><small>Kompyuterdan yuklang</small></button>
          </>
        ) : (
          <button type="button" className="md-quick" onClick={() => onAdd('file')}><span className="md-quick__ic"><Icon name="upload" /></span><b>MP3 fayl</b><small>Kompyuterdan yuklang</small></button>
        )}
      </div>
    </div>
  );
}

function VideoGrid({ items, onOpen, onEdit, onRemove, onAdd }) {
  return (
    <ul className="md-grid">
      {items.map((m) => {
        const cover = coverOf(m);
        const yt = youtubeId(m.youtube);
        return (
          <li key={m.id} className="md-video">
            <button type="button" className="md-video__screen" onClick={() => onOpen(m)} aria-label={`${m.title}: köriş`}>
              {cover ? <img src={cover} alt="" /> : m.src ? <video src={`${assetUrl(m.src)}#t=1`} preload="metadata" muted /> : <span className="md-video__none"><Video size={28} aria-hidden="true" /></span>}
              <span className="md-play" aria-hidden="true"><Play size={20} fill="currentColor" /></span>
              <span className={`md-src${yt ? ' md-src--yt' : ''}`}>{yt ? <><Youtube size={13} aria-hidden="true" />YouTube</> : 'MP4'}</span>
              {m.duration && <span className="md-dur">{m.duration}</span>}
              {m.status === 'draft' && <span className="md-draft">Qoralama</span>}
            </button>
            <div className="md-video__body">
              <button type="button" className="md-video__title a-clamp" onClick={() => onEdit(m)}>{m.title}</button>
              <div className="md-video__meta">
                <span>{dayLabel(m.date)}</span>
                <span className="md-video__tools">
                  <button type="button" className="a-iconbtn" onClick={() => onEdit(m)} aria-label="Tahrirlaş" title="Tahrirlaş"><Icon name="edit" /></button>
                  <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => onRemove(m)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
                </span>
              </div>
            </div>
          </li>
        );
      })}
      <li className="md-addcard"><button type="button" onClick={() => onAdd()}><span><Icon name="plus" /></span><b>Video qöşiş</b><small>YouTube yoki MP4</small></button></li>
    </ul>
  );
}

function AudioList({ items, onEdit, onRemove }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(null);
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const tick = () => { setProgress(el.duration ? el.currentTime / el.duration : 0); setTime(fmtTime(el.currentTime) || '0:00'); };
    const end = () => { setPlaying(null); setProgress(0); };
    el.addEventListener('timeupdate', tick);
    el.addEventListener('ended', end);
    return () => { el.removeEventListener('timeupdate', tick); el.removeEventListener('ended', end); el.pause(); };
  }, []);

  const toggle = (m) => {
    const el = ref.current;
    if (playing === m.id) { el.pause(); setPlaying(null); return; }
    el.src = assetUrl(m.src);
    el.play().then(() => setPlaying(m.id)).catch(() => setPlaying(null));
    setProgress(0); setTime('0:00');
  };
  const seek = (e, m) => {
    const el = ref.current;
    if (playing !== m.id || !el.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    el.currentTime = ((e.clientX - r.left) / r.width) * el.duration;
  };

  return (
    <>
      <audio ref={ref} preload="none" hidden />
      <ul className="md-audios">
        {items.map((m, i) => {
          const on = playing === m.id;
          return (
            <li key={m.id} className={`md-audio${on ? ' is-playing' : ''}`}>
              <button type="button" className="md-audio__play" onClick={() => toggle(m)} disabled={!m.src} aria-label={on ? 'Töxtatiş' : `${m.title}: tinglaş`}>
                {on ? <Pause size={18} fill="currentColor" aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}
              </button>
              <div className="md-audio__main">
                <div className="md-audio__top">
                  <span className="md-audio__n">{String(i + 1).padStart(2, '0')}</span>
                  <button type="button" className="md-audio__title" onClick={() => onEdit(m)}>{m.title}</button>
                  {m.status === 'draft' && <StatusBadge status="draft" />}
                </div>
                <div className="md-audio__track" onClick={(e) => seek(e, m)} aria-hidden="true">
                  <i style={{ width: `${on ? progress * 100 : 0}%` }} />
                  {[...Array(40)].map((_, k) => <b key={k} style={{ height: `${30 + Math.abs(Math.sin((m.id + 1) * (k + 3))) * 70}%` }} />)}
                </div>
              </div>
              <span className="md-audio__time">{on ? `${time} / ` : ''}{m.duration || '—'}</span>
              <span className="md-audio__date">{dayLabel(m.date)}</span>
              <span className="md-audio__tools">
                <button type="button" className="a-iconbtn" onClick={() => onEdit(m)} aria-label="Tahrirlaş" title="Tahrirlaş"><Icon name="edit" /></button>
                <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => onRemove(m)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function PhotoGrid({ items, total }) {
  return (
    <>
      <div className="md-note">
        <Icon name="info" />
        <span>Foto bölim alohida yuritilmaydi: rasmi bor har bir yangilik saytda albom bölib çiqadi. Rasm qöşiş yoki almaştiriş uçun yangilikni tahrirlang.</span>
        <Link href="/admin/yangiliklar" className="a-btn a-btn--sm">Yangiliklarga ötiş<Icon name="arrowRight" /></Link>
      </div>
      <ul className="md-photos">
        {items.map((p) => (
          <li key={p.id}>
            <Link href={`/admin/yangiliklar/${p.id}`} className="md-photo">
              <img src={assetUrl(p.cover)} alt="" loading="lazy" />
              {p.count > 1 && <span className="md-photo__count"><Icon name="media" />{p.count}</span>}
              <span className="md-photo__cap"><b className="a-clamp">{p.title}</b><small>{dayLabel(p.date)}</small></span>
            </Link>
          </li>
        ))}
      </ul>
      {total > items.length && <p className="md-more">Oxirgi {items.length} ta albom körsatilgan · jami {total} ta</p>}
    </>
  );
}

/* ---------- Sahifa ---------- */
export default function MediaAdminPage() {
  const { toast, confirm } = useFeedback();
  const [kind, setKind] = useState('video');
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const { data, loading, error, reload } = useLoad(`/media?kind=${kind}`);
  const counts = data?.counts;
  const media = kind !== 'photo';

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data?.items ?? []).filter((m) => (!needle || m.title.toLowerCase().includes(needle)) && (!status || m.status === status));
  }, [data, q, status]);

  const remove = async (m) => {
    const ok = await confirm({ title: 'Öçiriş', text: `“${m.title}” mediatekadan öçiriladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/media/${m.id}`, { method: 'DELETE' });
      toast('Öçirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };
  const choose = (v) => { setKind(v); setQ(''); setStatus(''); };
  const add = (preset) => setEditing({ preset });
  const all = data?.items ?? [];

  return (
    <div className="md">
      <PageHead title="Mediateka" desc="Saytdagi video, audio va foto bölimlari. Özgariş saqlangaç saytda darhol körinadi.">
        <a className="a-btn a-btn--ghost" href={`/mediateka/${kind === 'photo' ? 'foto' : kind}`} target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda köriş</a>
        {media && <button type="button" className="a-btn" onClick={() => add()}><Icon name="plus" />{kind === 'video' ? 'Video qöşiş' : 'Audio qöşiş'}</button>}
      </PageHead>

      <div className="md-tabs" role="tablist" aria-label="Media turi">
        {TABS.map(({ value, label, desc, Glyph }) => (
          <button key={value} type="button" role="tab" aria-selected={kind === value} className={`md-tab md-tab--${value}${kind === value ? ' is-active' : ''}`} onClick={() => choose(value)}>
            <span className="md-tab__ic"><Glyph size={22} strokeWidth={1.8} aria-hidden="true" /></span>
            <span className="md-tab__text"><b>{label}</b><small>{desc}</small></span>
            <span className="md-tab__num">{counts ? counts[value] : '…'}</span>
          </button>
        ))}
      </div>

      <section className={`md-panel${loading && data ? ' is-loading' : ''}`}>
        {media && all.length > 0 && (
          <div className="md-toolbar">
            <label className="md-search">
              <Icon name="search" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sarlavha böyiça qidiriş" aria-label="Qidiriş" />
            </label>
            <div className="md-seg" role="radiogroup" aria-label="Holat">
              {[['', 'Hammasi'], ['published', 'E’lon qilingan'], ['draft', 'Qoralama']].map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={status === v} className={status === v ? 'is-active' : ''} onClick={() => setStatus(v)}>{l}</button>
              ))}
            </div>
            <span className="md-count">{items.length} / {all.length}</span>
          </div>
        )}
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data}>
          {kind === 'photo' ? (
            all.length ? <PhotoGrid items={all} total={counts?.photo ?? all.length} /> : <div className="md-empty"><h2>Rasmli yangilik yöq</h2><p>Yangilikka rasm qöşilsa, u şu yerda albom bölib çiqadi.</p></div>
          ) : !all.length ? (
            <Empty kind={kind} onAdd={add} />
          ) : !items.length ? (
            <div className="md-none"><Icon name="search" /><p>Bu filtr böyiça heç narsa topilmadi.</p></div>
          ) : kind === 'video' ? (
            <VideoGrid items={items} onOpen={setViewing} onEdit={(m) => setEditing(m)} onRemove={remove} onAdd={add} />
          ) : (
            <AudioList items={items} onEdit={(m) => setEditing(m)} onRemove={remove} />
          )}
        </LoadState>
      </section>

      {viewing && !editing && <VideoPreview m={viewing} onClose={() => setViewing(null)} onEdit={() => { setEditing(viewing); setViewing(null); }} />}
      {editing && media && (
        <MediaForm
          key={kind}
          item={editing.id ? editing : null}
          kind={kind}
          preset={editing.preset}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); }}
        />
      )}
    </div>
  );
}
