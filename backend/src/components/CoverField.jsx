'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon, Modal, api, useFeedback } from './ui';
import { PickerModal } from './MediaPicker';
import { assetUrl } from '@/lib/format';

const RATIOS = [
  { id: '3:2', label: '3:2', value: 3 / 2, hint: 'Sayt kartalari uchun' },
  { id: '16:9', label: '16:9', value: 16 / 9 },
  { id: '4:3', label: '4:3', value: 4 / 3 },
  { id: '1:1', label: '1:1', value: 1 },
];
const MAX_ZOOM = 4;
const MAX_OUTPUT = 1600; // Saqlanadigan rasm eni (px). Kichik rasm kattalashtirilmaydi
const MIN_GOOD = 800; // Bundan kichik kesim saytda xira ko'rinadi
const STAGE_RATIO = 16 / 10;
const FRAME_MARGIN = 28;
const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
const MAX_FILE = 50 * 1024 * 1024;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Canvas brauzerda "ifloslanmasligi" uchun rasm shu saytning o'zidan olinadi */
function loadableSrc(url) {
  const oak = url.match(/^https?:\/\/(?:www\.)?oak\.uz\/+((?:userfiles|images)\/.+)$/i);
  return oak ? `/oak-fayl/${oak[1]}` : assetUrl(url);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:/i.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Rasmni ochib bo‘lmadi'));
    img.src = src;
  });
}

/** Burilgan rasm o'lchami */
const turned = (img, rotation) => (rotation % 180 === 0
  ? { w: img.naturalWidth, h: img.naturalHeight }
  : { w: img.naturalHeight, h: img.naturalWidth });

/** Rasmni chizadi: (cx, cy) markaz nuqtasi canvas markaziga tushadi. Ko'rinish ham, natija ham shu funksiyadan */
function draw(ctx, img, { cx, cy, rotation }, W, H, scale, background) {
  ctx.save();
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(W / 2, H / 2);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);
  const { w, h } = turned(img, rotation);
  ctx.translate(w / 2, h / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();
}

/** Kesish oynasi: rasm tortiladi, kattalashtiriladi, buriladi; ramka tanlangan nisbatda */
function CropModal({ source, onClose, onDone }) {
  const { toast } = useFeedback();
  const stage = useRef(null);
  const canvas = useRef(null);
  const [img, setImg] = useState(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [ratioId, setRatioId] = useState('3:2');
  const [view, setView] = useState({ zoom: 1, rotation: 0, cx: 0, cy: 0 });
  const [busy, setBusy] = useState(false);
  const ratio = RATIOS.find((r) => r.id === ratioId).value;

  useEffect(() => {
    let live = true;
    loadImage(source.src).then((loaded) => {
      if (!live) return;
      setImg(loaded);
      setView({ zoom: 1, rotation: 0, cx: loaded.naturalWidth / 2, cy: loaded.naturalHeight / 2 });
    }).catch(() => {
      if (!live) return;
      toast('Bu rasmni ochib bo‘lmadi. JPG, PNG yoki WEBP faylni kompyuterdan yuklang.', 'err');
      onClose();
    });
    return () => { live = false; };
  }, [source.src, onClose, toast]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Ramka (ekranda) va u ko'rsatadigan rasm qismi (rasm pikselida)
  const frame = useMemo(() => {
    const maxW = Math.max(1, size.w - FRAME_MARGIN * 2);
    const maxH = Math.max(1, size.h - FRAME_MARGIN * 2);
    const w = Math.min(maxW, maxH * ratio);
    return { w, h: w / ratio };
  }, [size, ratio]);

  const windowOf = useCallback((v, r = ratio) => {
    const { w, h } = turned(img, v.rotation);
    const width = Math.min(w, h * r) / v.zoom;
    return { width, height: width / r, imgW: w, imgH: h };
  }, [img, ratio]);

  /** Ramka rasmdan chiqib ketmasin */
  const fit = useCallback((v, r = ratio) => {
    const { width, height, imgW, imgH } = windowOf(v, r);
    return { ...v, cx: clamp(v.cx, width / 2, imgW - width / 2), cy: clamp(v.cy, height / 2, imgH - height / 2) };
  }, [ratio, windowOf]);

  useEffect(() => {
    if (img) setView((v) => fit(v));
  }, [img, ratioId]); // eslint-disable-line react-hooks/exhaustive-deps

  const crop = img ? windowOf(view) : null;
  const scale = crop ? frame.w / crop.width : 1;

  useEffect(() => {
    const el = canvas.current;
    if (!el || !img || !size.w) return;
    const dpr = window.devicePixelRatio || 1;
    el.width = Math.round(size.w * dpr);
    el.height = Math.round(size.h * dpr);
    draw(el.getContext('2d'), img, view, el.width, el.height, scale * dpr, '#10131a');
  }, [img, view, size, scale]);

  const setZoom = useCallback((z) => setView((v) => fit({ ...v, zoom: clamp(z, 1, MAX_ZOOM) })), [fit]);
  const move = useCallback((dx, dy) => setView((v) => fit({ ...v, cx: v.cx - dx / scale, cy: v.cy - dy / scale })), [fit, scale]);

  const rotate = (deg) => {
    setView((v) => {
      const { w, h } = turned(img, v.rotation);
      const rotation = (v.rotation + deg + 360) % 360;
      // Markaz nuqtasi rasm bilan birga buriladi
      const next = deg > 0 ? { cx: h - v.cy, cy: v.cx } : { cx: v.cy, cy: w - v.cx };
      return fit({ ...v, ...next, rotation });
    });
  };
  const reset = () => {
    const rotation = 0;
    setView(fit({ zoom: 1, rotation, cx: img.naturalWidth / 2, cy: img.naturalHeight / 2 }));
  };

  // Sichqoncha g'ildiragi bilan zoom: sahifa aylanmasligi uchun passiv bo'lmagan tinglovchi
  useEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      setView((v) => fit({ ...v, zoom: clamp(v.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08), 1, MAX_ZOOM) }));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [fit]);

  const drag = useRef(null);
  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    move(e.clientX - drag.current.x, e.clientY - drag.current.y);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = () => { drag.current = null; };
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 40 : 10;
    const keys = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (keys[e.key]) { e.preventDefault(); move(...keys[e.key]); }
    if (e.key === '+' || e.key === '=') setZoom(view.zoom + 0.1);
    if (e.key === '-') setZoom(view.zoom - 0.1);
  };

  const outWidth = crop ? Math.round(Math.min(MAX_OUTPUT, crop.width)) : 0;
  const outHeight = crop ? Math.round(outWidth / ratio) : 0;

  const apply = async () => {
    setBusy(true);
    try {
      const out = document.createElement('canvas');
      out.width = outWidth;
      out.height = outHeight;
      // JPG'da shaffoflik yo'q: shaffof joylar oq bo'ladi
      draw(out.getContext('2d'), img, view, outWidth, outHeight, outWidth / crop.width, '#fff');
      const blob = await new Promise((resolve) => { out.toBlob(resolve, 'image/jpeg', 0.9); });
      if (!blob) throw new Error('Rasmni tayyorlab bo‘lmadi');
      await onDone(blob, `${source.name}-cover.jpg`);
    } catch (e) {
      // Tashqi saytdagi rasmni canvas orqali saqlash brauzerda taqiqlangan
      toast(e.name === 'SecurityError' ? 'Tashqi saytdagi bu rasmni kesib bo‘lmadi. Uni kompyuterga saqlab, shu yerdan yuklang.' : e.message, 'err');
      setBusy(false);
    }
  };

  const useOriginal = async () => {
    setBusy(true);
    try {
      await onDone(source.file, source.file.name);
    } catch (e) {
      toast(e.message, 'err');
      setBusy(false);
    }
  };

  return (
    <Modal title="Rasmni kesish" onClose={onClose} size="lg">
      <div className="a-crop">
        <div
          ref={stage}
          className="a-crop__stage"
          style={{ aspectRatio: STAGE_RATIO }}
          role="application"
          tabIndex={0}
          aria-label="Rasmni joylash: sichqoncha bilan torting yoki strelka tugmalarini bosing, + va - bilan kattalashtiring"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        >
          <canvas ref={canvas} />
          <div className="a-crop__frame" style={{ width: frame.w, height: frame.h }} aria-hidden="true"><i /><i /><i /><i /></div>
          {!img && <span className="a-crop__load"><Icon name="spin" spin />Yuklanmoqda…</span>}
        </div>

        <div className="a-crop__tools">
          <div className="a-crop__ratios" role="group" aria-label="Nisbat">
            {RATIOS.map((r) => (
              <button key={r.id} type="button" className={r.id === ratioId ? 'is-active' : ''} aria-pressed={r.id === ratioId} title={r.hint} onClick={() => setRatioId(r.id)}>
                {r.label}
              </button>
            ))}
          </div>
          <label className="a-crop__zoom">
            <span className="a-sr">Kattalashtirish</span>
            <Icon name="image" />
            <input type="range" min="1" max={MAX_ZOOM} step="0.01" value={view.zoom} disabled={!img} onChange={(e) => setZoom(Number(e.target.value))} />
            <b>{Math.round(view.zoom * 100)}%</b>
          </label>
          <div className="a-crop__turn">
            <button type="button" className="a-iconbtn" disabled={!img} onClick={() => rotate(-90)} aria-label="Chapga burish" title="Chapga burish"><Icon name="restore" /></button>
            <button type="button" className="a-iconbtn" disabled={!img} onClick={() => rotate(90)} aria-label="O‘ngga burish" title="O‘ngga burish"><Icon name="restore" flip="horizontal" /></button>
            <button type="button" className="a-btn a-btn--ghost a-btn--sm" disabled={!img} onClick={reset}>Asl holat</button>
          </div>
        </div>

        <p className={`a-crop__info${crop && crop.width < MIN_GOOD ? ' is-warn' : ''}`} role="status">
          {crop && (crop.width < MIN_GOOD
            ? <><Icon name="alert" />Kesim kichik ({outWidth}×{outHeight}), saytda xira ko‘rinishi mumkin. Kattalashtirishni kamaytiring yoki kattaroq rasm yuklang.</>
            : <>Saqlanadigan o‘lcham: <b>{outWidth}×{outHeight}</b> px. Saytdagi kartalar uchun 3:2 mos keladi.</>)}
        </p>

        <div className="a-modal__foot">
          {source.file && <button type="button" className="a-btn a-btn--ghost" style={{ marginRight: 'auto' }} disabled={busy} onClick={useOriginal}>Kesmasdan joylash</button>}
          <button type="button" className="a-btn a-btn--ghost" disabled={busy} onClick={onClose}>Bekor qilish</button>
          <button type="button" className="a-btn" disabled={!img || busy} onClick={apply}>
            <Icon name={busy ? 'spin' : 'check'} spin={busy} />{busy ? 'Saqlanmoqda…' : 'Kesib joylash'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** Cover rasm maydoni: yuklash yoki tashlash → kesish → saytga joylash */
export default function CoverField({ id, value, onChange }) {
  const { toast } = useFeedback();
  const input = useRef(null);
  const [source, setSource] = useState(null);
  const [over, setOver] = useState(false);
  const [picker, setPicker] = useState(false);

  const closeCrop = useCallback(() => {
    setSource((s) => {
      if (s?.file) URL.revokeObjectURL(s.src);
      return null;
    });
    if (input.current) input.current.value = '';
  }, []);

  const openFile = (file) => {
    if (!file) return;
    if (!ACCEPT.split(',').includes(file.type)) {
      toast('Faqat JPG, PNG, WEBP yoki GIF rasm yuklash mumkin', 'err');
      return;
    }
    if (file.size > MAX_FILE) {
      toast('Rasm hajmi 50 MB dan oshmasligi kerak', 'err');
      return;
    }
    setSource({ src: URL.createObjectURL(file), file, name: file.name.replace(/\.[^.]+$/, '').slice(0, 120) || 'rasm' });
  };

  const openExisting = (url) => setSource({ src: loadableSrc(url), file: null, name: 'rasm' });

  const finish = async (blob, name) => {
    const form = new FormData();
    form.append('file', blob, name);
    const saved = await api('/files', { method: 'POST', form });
    onChange(saved.url);
    toast('Rasm joylandi. O‘zgarishni saqlashni unutmang.');
    closeCrop();
  };

  const onDrop = (e) => {
    e.preventDefault();
    setOver(false);
    openFile(e.dataTransfer.files[0]);
  };
  const dragProps = {
    onDragOver: (e) => { e.preventDefault(); setOver(true); },
    onDragLeave: () => setOver(false),
    onDrop,
  };

  return (
    <div className="a-cover">
      <input ref={input} id={id} className="a-sr" type="file" accept={ACCEPT} tabIndex={-1} aria-label="Rasm faylini tanlash" onChange={(e) => openFile(e.target.files[0])} />

      {value ? (
        <div className={`a-cover__preview${over ? ' is-over' : ''}`} {...dragProps}>
          <img src={assetUrl(value)} alt="Asosiy rasm" />
        </div>
      ) : (
        <button type="button" className={`a-cover__empty${over ? ' is-over' : ''}`} onClick={() => input.current?.click()} {...dragProps}>
          <Icon name="upload" />
          <b>Rasm yuklang</b>
          <small>yoki shu yerga tashlang. JPG, PNG, WEBP, 50 MB gacha</small>
        </button>
      )}

      <div className="a-cover__actions">
        {value ? (
          <>
            <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => openExisting(value)}><Icon name="edit" />Kesish</button>
            <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => input.current?.click()}><Icon name="upload" />Almashtirish</button>
            <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => setPicker(true)}><Icon name="files" />Kutubxona</button>
            <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => onChange('')} aria-label="Rasmni olib tashlash" title="Olib tashlash"><Icon name="trash" /></button>
          </>
        ) : (
          <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => setPicker(true)}><Icon name="files" />Kutubxonadan tanlash</button>
        )}
      </div>

      <details className="a-cover__url">
        <summary>Manzil bilan kiritish</summary>
        <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="/uploads/rasm.jpg yoki https://…" aria-label="Rasm manzili" />
      </details>

      {source && <CropModal source={source} onClose={closeCrop} onDone={finish} />}
      {picker && <PickerModal kind="image" onClose={() => setPicker(false)} onPick={(url) => { setPicker(false); onChange(url); }} />}
    </div>
  );
}
