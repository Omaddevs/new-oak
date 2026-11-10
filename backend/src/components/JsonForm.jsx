'use client';

// Har qanday JSON ma'lumot uchun forma: sahifa bloklari va sozlamalar shu orqali tahrirlanadi.
// Maydon turi qiymatdan aniqlanadi; nomlar LABELS lug'atidan olinadi.
import { useState } from 'react';
import { Field, Icon } from './ui';
import { FileField } from './MediaPicker';

const LABELS = {
  title: 'Sarlavha', name: 'Nomi', text: 'Matn', href: 'Havola', icon: 'Ikonka', items: 'Elementlar', label: 'Yorliq', value: 'Qiymat',
  desc: 'Tavsif', description: 'Tavsif', date: 'Sana', kind: 'Turi', file: 'Fayl', src: 'Manba', alt: 'Rasm izohi', width: 'Eni', height: 'Böyi',
  note: 'Izoh', notes: 'Izohlar', link: 'Havola', links: 'Havolalar', children: 'Içki bölimlar', position: 'Lavozim', phone: 'Telefon',
  phoneHref: 'Telefon havolasi', email: 'E-mail', reception: 'Qabul kunlari', photo: 'Rasm', bio: 'Biografiya', duties: 'Vazifalar', dutiesTitle: 'Vazifalar sarlavhasi',
  featured: 'Ajratib körsatiş', staff: 'Xodimlar', role: 'Lavozim', degree: 'Ilmiy daraja', id: 'Identifikator', lead: 'Kiriş matni', leadHref: 'Kiriş matni havolasi',
  q: 'Savol', a: 'Javob', tag: 'Mavzu', topics: 'Mavzular', steps: 'Bosqiçlar', action: 'Tugma matni', pdf: 'PDF', format: 'Fayl formati tugmasi', meta: 'Qöşimça',
  download: 'Yuklab oliş', list: 'Röyxat raqami', source: 'Manba', searchLabel: 'Qidiruv yorliği', caption: 'Izoh', code: 'Şifr', short: 'Qisqartma', color: 'Rang',
  logo: 'Logotip', cover: 'Muqova', line1: '1-qator', line2: '2-qator', line3: '3-qator', line4: '4-qator', fullName: 'Töliq nomi', heroTop: 'Banner yuqori matni',
  heroMain: 'Banner asosiy matni', trustPhone: 'Işonç telefoni', trustPhoneHref: 'Işonç telefoni havolasi', fax: 'Faks', address: 'Manzil', workHours: 'Iş vaqti',
  transport: 'Transport', contactUrl: 'Boğlaniş sahifasi', mapEmbed: 'Xarita havolasi', site: 'Sayt manzili', handle: 'Tarmoqdagi nomi', top: 'Yuqori matn', accent: 'Ajratilgan matn',
  main: 'Asosiy matn', more: '“Batafsil” havolasi', paragraphs: 'Xatboşilar', sourceNote: 'Manba izohi', allHref: '“Barçasi” havolasi', chapters: 'Boblar', approved: 'Tasdiqlangan',
  facts: 'Faktlar', head: 'Rahbar', advisers: 'Maslahatçilar', branches: 'Tarmoqlar', footnotes: 'Izohlar', nodes: 'Bölinmalar', subtitle: 'Kiçik sarlavha', chain: 'Zanjir', dashed: 'Uzuq çiziq',
  mark: 'Belgi', groups: 'Guruhlar', rows: 'Qatorlar', leaders: 'Rahbarlar', time: 'Vaqt', hours: 'Soatlar', field: 'Yönaliş', fields: 'Yönalişlar', metric: 'Körsatkiç', wide: 'Keng',
  columns: 'Ustunlar', search: 'Qidiruv maydoni matni', pageSize: 'Bir sahifadagi qatorlar', stanzas: 'Bandlar', credits: 'Mualliflar', audio: 'Audio', notesAlt: 'Nota izohi', imageAlt: 'Rasm izohi',
  type: 'Blok turi', plain: 'Oq kartasiz', intro: 'Kiriş xatboşilari',
};

const ICON_NAMES = 'link external mail phone mobile share eye volume clock chevron chevronR menu close search chat calendar send file download cap book award shield users laptop megaphone clipboard database list help alert forum map arrowUp flask atom leaf gear heart scale chart globe palette building brain paw pill feather home check image contrast play sliders keyboard text access facebook telegram youtube instagram linkedin'.split(' ');

const IMAGE_KEYS = /^(image|img|photo|cover|logo|poster|notes)$/;
const FILE_KEYS = /^(file|pdf)$/;
const SUMMARY_KEYS = ['title', 'name', 'q', 'label', 'text', 'kind', 'value', 'code'];

// Ro'yxat elementlarining to'liq shakli: bo'sh ro'yxatga ham to'g'ri element qo'shiladi,
// mavjud elementda yo'q maydonlar (masalan, telefon) ham formada chiqadi
const ITEM_SHAPES = {
  staff: { name: '', role: '', degree: '', photo: '', phone: '', email: '', bio: [] },
};
// Elementlari uzun matn bo'ladigan ro'yxatlar
const TEXT_LISTS = /^(bio|duties)$/;

const humanize = (k) => LABELS[k] ?? String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());

/** Yangi element uchun qolip: birinchi element shakli, qiymatlari bo'sh */
function blank(v) {
  if (Array.isArray(v)) return [];
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'type' ? x : blank(x)]));
  if (typeof v === 'number') return 0;
  if (typeof v === 'boolean') return false;
  if (v === null) return null;
  return '';
}

function summaryOf(item, i) {
  if (item && typeof item === 'object' && !Array.isArray(item)) {
    for (const k of SUMMARY_KEYS) if (typeof item[k] === 'string' && item[k]) return item[k];
    const first = Object.values(item).find((x) => typeof x === 'string' && x);
    if (first) return first;
  }
  if (Array.isArray(item)) return item.filter((x) => typeof x === 'string').join(' · ') || `${i + 1}-element`;
  return `${i + 1}-element`;
}

function Move({ i, n, onMove, onRemove }) {
  return (
    <span className="a-jf__tools">
      <button type="button" className="a-iconbtn" disabled={i === 0} onClick={() => onMove(i, -1)} aria-label="Yuqoriga"><Icon name="up" /></button>
      <button type="button" className="a-iconbtn" disabled={i === n - 1} onClick={() => onMove(i, 1)} aria-label="Pastga"><Icon name="down" /></button>
      <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => onRemove(i)} aria-label="Öçiriş"><Icon name="trash" /></button>
    </span>
  );
}

function ObjectItem({ item, i, n, onChange, onMove, onRemove, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="a-jf__item">
      <div className="a-jf__itemhead">
        <button type="button" className="a-jf__itemtitle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {i + 1}. {summaryOf(item, i)}
        </button>
        <Move i={i} n={n} onMove={onMove} onRemove={onRemove} />
      </div>
      {open && <div className="a-jf__itembody"><JsonValue value={item} onChange={onChange} /></div>}
    </div>
  );
}

function ArrayField({ label, value, onChange, defaultOpen, shape, multiline }) {
  const [open, setOpen] = useState(defaultOpen ?? value.length <= 4);
  const [added, setAdded] = useState(-1);
  const move = (i, d) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const remove = (i) => onChange(value.filter((_, k) => k !== i));
  const set = (i, v) => onChange(value.map((x, k) => (k === i ? v : x)));
  const add = () => {
    onChange([...value, shape ? structuredClone(shape) : value.length ? blank(value[0]) : '']);
    setAdded(value.length);
    setOpen(true);
  };

  return (
    <div className={`a-jf__arr${open ? ' is-open' : ''}`}>
      <button type="button" className="a-jf__arrhead" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {label} <em>{value.length}</em><Icon name="chevron" />
      </button>
      {open && (
        <div className="a-jf__arrbody">
          {value.map((item, i) => (
            item && typeof item === 'object' && !Array.isArray(item) ? (
              <ObjectItem key={i} item={shape ? { ...shape, ...item } : item} i={i} n={value.length} onChange={(v) => set(i, v)} onMove={move} onRemove={remove} defaultOpen={i === added} />
            ) : Array.isArray(item) ? (
              <div className="a-jf__row" key={i}>
                <ArrayField label={`${i + 1}-qator`} value={item} onChange={(v) => set(i, v)} defaultOpen={false} />
                <Move i={i} n={value.length} onMove={move} onRemove={remove} />
              </div>
            ) : (
              <div className="a-jf__row" key={i}>
                <Primitive value={item} onChange={(v) => set(i, v)} ariaLabel={`${label}: ${i + 1}`} multiline={multiline} />
                <Move i={i} n={value.length} onMove={move} onRemove={remove} />
              </div>
            )
          ))}
          <div><button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={add}><Icon name="plus" />Qöşiş</button></div>
        </div>
      )}
    </div>
  );
}

function Primitive({ id, value, onChange, ariaLabel, multiline, ...rest }) {
  // Maydon turi faqat ochilganda tanlanadi: yozish paytida almashsa, kursor maydondan chiqib ketadi
  const [area] = useState(() => multiline || String(value ?? '').length > 90 || String(value ?? '').includes('\n'));
  if (typeof value === 'number') {
    return <input id={id} className="a-input" type="number" value={value} onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))} aria-label={ariaLabel} {...rest} />;
  }
  const text = value ?? '';
  if (area) {
    return <textarea id={id} className="a-input" rows={Math.max(multiline ? 3 : 1, Math.min(10, Math.ceil(String(text).length / 90) + 1))} value={text} onChange={(e) => onChange(e.target.value)} aria-label={ariaLabel} {...rest} />;
  }
  return <input id={id} className="a-input" value={text} onChange={(e) => onChange(e.target.value)} aria-label={ariaLabel} {...rest} />;
}

function Prop({ k, value, onChange }) {
  const label = humanize(k);
  if (k === 'type' && typeof value === 'string') {
    return <div className="a-field"><span style={{ fontSize: 13, fontWeight: 700 }}>{label}</span><span><span className="a-jf__fixed">{value}</span></span></div>;
  }
  if (typeof value === 'boolean') {
    return <label className="a-check"><input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
  }
  if (Array.isArray(value)) return <div className="a-field--wide"><ArrayField label={label} value={value} onChange={onChange} shape={ITEM_SHAPES[k]} multiline={TEXT_LISTS.test(k)} /></div>;
  if (value && typeof value === 'object') {
    return (
      <div className="a-field--wide a-jf__arr is-open">
        <div className="a-jf__arrhead">{label}</div>
        <div className="a-jf__arrbody"><JsonValue value={value} onChange={onChange} /></div>
      </div>
    );
  }
  if (IMAGE_KEYS.test(k) && typeof value !== 'number') return <Field label={label}><FileField value={value} onChange={onChange} /></Field>;
  if (FILE_KEYS.test(k) && typeof value === 'string') return <Field label={label}><FileField kind="document" value={value} onChange={onChange} /></Field>;
  if (k === 'icon') {
    return (
      <Field label={label} hint="Sayt ikonkasi nomi">
        <input className="a-input" list="a-icon-names" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      </Field>
    );
  }
  const long = typeof value === 'string' && value.length > 90;
  return <Field label={label} wide={long}><Primitive value={value} onChange={onChange} /></Field>;
}

export function JsonValue({ value, onChange }) {
  if (Array.isArray(value)) return <ArrayField label="Elementlar" value={value} onChange={onChange} defaultOpen />;
  if (value && typeof value === 'object') {
    return (
      <div className="a-grid">
        {Object.entries(value).map(([k, v]) => (
          <Prop key={k} k={k} value={v} onChange={(nv) => onChange({ ...value, [k]: nv })} />
        ))}
      </div>
    );
  }
  return <Primitive value={value} onChange={onChange} ariaLabel="Qiymat" />;
}

export function IconDatalist() {
  return <datalist id="a-icon-names">{ICON_NAMES.map((n) => <option key={n} value={n} />)}</datalist>;
}

/** Xom JSON tahrirlagichi: noto'g'ri bo'lsa xatoni ko'rsatadi, to'g'ri bo'lganda qiymatni yangilaydi */
export function JsonText({ value, onChange, onValidity }) {
  const [text, setText] = useState(() => JSON.stringify(value, null, 2));
  const [error, setError] = useState('');
  const change = (t) => {
    setText(t);
    try {
      const parsed = JSON.parse(t);
      setError('');
      onValidity?.(true);
      onChange(parsed);
    } catch (e) {
      setError(e.message);
      onValidity?.(false);
    }
  };
  return (
    <div className="a-stack">
      <textarea className="a-code" spellCheck={false} value={text} onChange={(e) => change(e.target.value)} aria-label="JSON" />
      {error && <p className="a-login__error" role="alert"><Icon name="alert" />JSON xatosi: {error}</p>}
    </div>
  );
}
