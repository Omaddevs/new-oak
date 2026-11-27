// "Ekspert bo'lish uchun ariza" formasining kichik qismlari: maydon, tanlov, fayl, kalit so'zlar.
// Matnlar o'zbekcha (lotin); kirill tanlanganda avtomatik o'giriladi.
import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from 'react';
import Icon from '../Icon';
import { LANG } from '../../i18n';
import { latinToCyrillic } from '../../i18n/translit';

/** O'zbek matni joriy yozuvda (lotin/kirill) */
export const L = (s) => (LANG === 'uzc' && typeof s === 'string' ? latinToCyrillic(s) : s);

const MESSAGES = {
  required: 'Majburiy maydon',
  invalid: 'Notöğri qiymat',
  age: 'Yoşingiz kamida 21 bölişi kerak',
  url: 'Havola https:// bilan boşlanişi kerak',
  count: '5 tadan 10 tagaça kalit söz kiriting',
  short: 'Kamida 10 ta söz yozing',
  long: 'Matn juda uzun',
  size: 'Fayl hajmi ruxsat etilganidan katta',
  type: 'Fayl turi möş emas',
  unknown: 'Rasmiy röyxatdan tanlang',
  duplicate: 'Bu ixtisoslik allaqaçon tanlangan',
};
// Ayrim maydonlar uchun aniqroq izoh
const SPECIFIC = {
  'personal.orcid:invalid': 'ORCID formati: 0000-0002-1825-0097 (nazorat raqami möş kelmadi)',
  'personal.scopus:invalid': 'Scopus Author ID — 10–11 xonali raqam yoki scopus.com havolasi',
  'personal.passport:invalid': 'Pasport seriyasi va raqami (AA1234567) yoki JŞŞIR (14 raqam)',
  'personal.phone:invalid': 'Telefon raqamini xalqaro formatda kiriting: +998 90 123 45 67',
  'personal.email:invalid': 'E-mail manzilini töğri kiriting',
  'specialty.code:required': 'Ixtisoslikni röyxatdan tanlang',
  'personal.emailVerified:required': 'E-mail manzilini tasdiqlang',
  'education.degree.code:invalid': 'Şifr formati: 08.00.01',
  'summary.motivation:long': 'Köpi bilan 100 ta söz',
  'specialty.interests:long': 'Köpi bilan 300 belgi',
};
export const errorText = (path, code) => (code ? L(SPECIFIC[`${path}:${code}`] ?? MESSAGES[code] ?? MESSAGES.invalid) : '');

/** Maydon: yorliq + kiritish elementi + xato yoki izoh */
export function Field({ label, path, error, required, hint, wide, children, className = '' }) {
  const id = useId();
  const msg = errorText(path, error);
  const child = isValidElement(children)
    ? cloneElement(children, { id, 'aria-invalid': msg ? true : undefined, 'aria-describedby': msg || hint ? `${id}-d` : undefined })
    : children;
  return (
    <div className={`xp-field${msg ? ' is-invalid' : ''}${wide ? ' xp-field--wide' : ''} ${className}`} data-path={path}>
      {label && <label htmlFor={id}>{L(label)}{required && <em aria-hidden="true"> *</em>}</label>}
      {child}
      {(msg || hint) && <small id={`${id}-d`} className={msg ? 'xp-err' : 'xp-hint'}>{msg || L(hint)}</small>}
    </div>
  );
}

const SEARCH_FROM = 12; // shundan ko'p variant bo'lsa, ro'yxat ichida qidiruv chiqadi
const foldLabel = (s) => String(s).toLowerCase().replace(/[‘’ʻʼ`´']/g, '');

/**
 * Tanlash ro'yxati: brauzerning oddiy <select> o'rniga sayt uslubidagi ochiladigan ro'yxat.
 * Klaviatura: ↑ ↓ Home End — yurish, Enter/Space — tanlash, Esc — yopish, harf — shu harfdagi variantga o'tish.
 * Uzun ro'yxatda (davlatlar, yillar) yuqorida qidiruv maydoni bo'ladi. Pastda joy yetmasa, yuqoriga ochiladi.
 */
export function Select({ value, onChange, options, placeholder = 'Tanlang', id, disabled, className = '', ...aria }) {
  const listId = useId();
  const rootRef = useRef(null);
  const btnRef = useRef(null);
  const listRef = useRef(null);
  const searchRef = useRef(null);
  const typed = useRef({ s: '', t: 0 });
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [maxH, setMaxH] = useState(340);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(-1);

  const searchable = options.length >= SEARCH_FROM;
  const shown = q ? options.filter((o) => foldLabel(L(o.label)).includes(foldLabel(q)) || foldLabel(o.label).includes(foldLabel(q))) : options;
  const current = options.find((o) => o.value === value);

  // Pastda yoki tepada joy ko'proq bo'lgan tomonga ochiladi.
  // Yuqorida sayt menyusi va bosqichlar paneli (sticky) turadi: ro'yxat ular ostida qolmasin
  const place = () => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const sticky = document.querySelector('.xp-steps')?.getBoundingClientRect().bottom ?? 0;
    const below = window.innerHeight - r.bottom - 16;
    const above = r.top - Math.max(sticky, 0) - 16;
    const goUp = below < 240 && above > below;
    setUp(goUp);
    setMaxH(Math.max(160, Math.min(340, goUp ? above : below)));
  };
  const openList = () => {
    if (disabled) return;
    place();
    setQ('');
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const close = (focus = true) => { setOpen(false); if (focus) btnRef.current?.focus(); };
  const choose = (o) => { if (o) onChange(o.value); close(); };

  // Tashqariga bosilsa yopiladi
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    if (searchable) requestAnimationFrame(() => searchRef.current?.focus());
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, [open, searchable]);
  useEffect(() => { if (open) setActive(0); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const onKeyDown = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openList(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, shown.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(shown.length - 1); }
    else if (e.key === 'Enter' || (e.key === ' ' && !searchable)) { e.preventDefault(); choose(shown[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') setOpen(false);
    else if (!searchable && e.key.length === 1) {
      // Harf terib tez o'tish (qidiruvsiz qisqa ro'yxatlarda)
      const now = Date.now();
      typed.current = { s: (now - typed.current.t > 700 ? '' : typed.current.s) + e.key.toLowerCase(), t: now };
      const i = shown.findIndex((o) => foldLabel(L(o.label)).startsWith(typed.current.s));
      if (i !== -1) setActive(i);
    }
  };

  return (
    <div ref={rootRef} className={`xp-select${open ? ' is-open' : ''}${up ? ' is-up' : ''}${disabled ? ' is-disabled' : ''} ${className}`} onKeyDown={onKeyDown}>
      <button
        ref={btnRef} id={id} type="button" className={`xp-select__btn${current ? '' : ' is-empty'}`} disabled={disabled}
        role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId}
        aria-activedescendant={open && !searchable && shown[active] ? `${listId}-${active}` : undefined}
        onClick={() => (open ? close() : openList())}
        {...aria}
      >
        <span className="xp-select__val">{current ? L(current.label) : L(placeholder)}</span>
        <Icon name="chevron" size="sm" />
      </button>
      {open && (
        <div className="xp-select__pop" style={{ maxHeight: maxH }}>
          {searchable && (
            <span className="xp-select__search">
              <Icon name="search" size="sm" />
              <input
                ref={searchRef} type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Qidiriş…')}
                role="combobox" aria-controls={listId} aria-expanded="true" aria-autocomplete="list"
                aria-activedescendant={shown[active] ? `${listId}-${active}` : undefined} aria-label={L('Qidiriş')}
              />
            </span>
          )}
          <ul ref={listRef} id={listId} role="listbox" className="xp-select__list">
            {shown.map((o, i) => {
              const on = o.value === value;
              return (
                <li
                  key={o.value} id={`${listId}-${i}`} data-i={i} role="option" aria-selected={on}
                  className={`${i === active ? 'is-active' : ''}${on ? ' is-on' : ''}`}
                  onPointerEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(o)}
                >
                  <span>{L(o.label)}</span>
                  {on && <Icon name="check" size="sm" />}
                </li>
              );
            })}
            {!shown.length && <li className="xp-select__empty" role="presentation">{L('Heç narsa topilmadi')}</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Text({ value, onChange, placeholder = 'Kiriting', ...rest }) {
  return <input type="text" value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={L(placeholder)} {...rest} />;
}

export function Num({ value, onChange, max = 100000, step = 1, ...rest }) {
  return (
    <input
      type="number" inputMode="decimal" min="0" max={max} step={step} placeholder="0"
      value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest}
    />
  );
}

/** Bir nechta variantdan bittasi: tugmalar qatori (Boşlanğiç / Örtaça / Yuqori) */
export function Segmented({ value, onChange, options, label }) {
  return (
    <div className="xp-seg" role="radiogroup" aria-label={L(label)}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? 'is-on' : ''} onClick={() => onChange(o.value)}>
          {L(o.label)}
        </button>
      ))}
    </div>
  );
}

/** Belgilash kartasi (bir nechtasini tanlash mumkin) */
export function CheckCard({ checked, onChange, children }) {
  return (
    <label className={`xp-check${checked ? ' is-on' : ''}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="xp-check__box" aria-hidden="true"><Icon name="check" size="sm" /></span>
      <span>{typeof children === 'string' ? L(children) : children}</span>
    </label>
  );
}

const fmtSize = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Hujjat yuklash qatori: ikonka, sarlavha, izoh va "Tanlang" tugmasi */
export function FileDrop({ file, onChange, title, hint, accept, required, error, path }) {
  const ref = useRef(null);
  const [over, setOver] = useState(false);
  const msg = errorText(path, error);
  const pickFile = (f) => { if (f) onChange(f); };
  return (
    <div
      className={`xp-drop${over ? ' is-over' : ''}${msg ? ' is-invalid' : ''}${file ? ' has-file' : ''}`}
      data-path={path}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); pickFile(e.dataTransfer.files?.[0]); }}
    >
      <span className="xp-drop__ic" aria-hidden="true"><Icon name={file ? 'fileCheck' : 'upload'} /></span>
      <span className="xp-drop__text">
        <b>{L(title)}{required && <em aria-hidden="true"> *</em>}</b>
        {file ? <small>{file.name} · {fmtSize(file.size)}</small> : <small>{L(hint)}</small>}
        {msg && <small className="xp-err">{msg}</small>}
      </span>
      {file && (
        <button type="button" className="xp-iconbtn" onClick={() => { onChange(null); if (ref.current) ref.current.value = ''; }} aria-label={L('Faylni olib taşlaş')}>
          <Icon name="trash" size="sm" />
        </button>
      )}
      <button type="button" className="xp-pill" onClick={() => ref.current?.click()}>
        <Icon name="link" size="sm" />{L(file ? 'Almaştiriş' : 'Tanlang')}
      </button>
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => pickFile(e.target.files?.[0])} aria-label={L(title)} />
    </div>
  );
}

/** Kalit so'zlar: Enter yoki vergul bilan qo'shiladi */
export function Tags({ value, onChange, max = 10, placeholder }) {
  const [draft, setDraft] = useState('');
  const add = (raw) => {
    const parts = raw.split(/[,;\n]/).map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
    if (!parts.length) return;
    const next = [...value];
    for (const p of parts) if (next.length < max && !next.some((x) => x.toLowerCase() === p.toLowerCase())) next.push(p.slice(0, 80));
    onChange(next);
    setDraft('');
  };
  return (
    <div className="xp-tags">
      {value.map((t) => (
        <span key={t} className="xp-tag">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`${t} — ${L('öçiriş')}`}><Icon name="close" size="sm" /></button>
        </span>
      ))}
      {value.length < max && (
        <input
          type="text" value={draft} placeholder={L(placeholder)}
          onChange={(e) => (/[,;]/.test(e.target.value) ? add(e.target.value) : setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); add(draft); }
            if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => add(draft)}
        />
      )}
    </div>
  );
}

/** Raqamlangan bo'lim kartasi (01 Şaxsiy ma'lumotlar ...) */
export function Card({ n, title, desc, children, id }) {
  return (
    <section className="xp-card" id={id} aria-labelledby={`${id}-h`}>
      <header className="xp-card__head">
        <span className="xp-card__n" aria-hidden="true">{String(n).padStart(2, '0')}</span>
        <div>
          <h2 id={`${id}-h`}>{L(title)}</h2>
          {desc && <p>{L(desc)}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}

/** Takrorlanuvchi blok (ish joyi, ta'lim bosqichi) */
export function Repeat({ items, onAdd, onRemove, max, addLabel = 'Yana qöşiş', render, min = 0 }) {
  return (
    <>
      {items.map((item, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <div key={i} className="xp-box">
          {items.length > min && (
            <button type="button" className="xp-iconbtn xp-box__del" onClick={() => onRemove(i)} aria-label={L('Öçiriş')}><Icon name="trash" size="sm" /></button>
          )}
          {render(item, i)}
        </div>
      ))}
      {items.length < max && (
        <button type="button" className="xp-add" onClick={onAdd}><span aria-hidden="true">+</span>{L(addLabel)}</button>
      )}
    </>
  );
}
