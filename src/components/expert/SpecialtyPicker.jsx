// Ilmiy ixtisoslikni rasmiy röyxatdan tanlash (OAK, 2025): şifr yoki nomi böyiça qidiruv, klaviatura bilan boşqariladi.
// strict=false — röyxatda yöq (eski yoki xorijiy) şifrni ham qabul qiladi: nomi keyin qölda yoziladi.
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Icon from '../Icon';
import { SPECIALTIES, SPECIALTY } from '../../../backend/src/lib/expert-specialties.js';
import { SCIENCE_FIELD } from '../../../backend/src/lib/expert-meta.js';
import { foldScript } from '../../i18n/translit';
import { L } from './ui';

const INDEX = SPECIALTIES.map(([code, name]) => ({ code, name, key: foldScript(`${code} ${name}`) }));
const CODE_RE = /^\d{2}\.\d{2}\.\d{2}$/;
const LIMIT = 60;

const labelOf = (code) => (SPECIALTY[code] ? `${code} — ${L(SPECIALTY[code])}` : code);

/** Kiritilgan raqamlarni şifr ko'rinişiga keltiradi: 080001 → 08.00.01 */
function asCode(q) {
  const digits = q.replace(/\D/g, '');
  if (digits.length !== 6 || /[^\d.\s]/.test(q.trim())) return '';
  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`;
}

export default function SpecialtyPicker({ value, onChange, field = '', strict = true, placeholder = 'Şifr yoki nomini yozing', id, ...aria }) {
  const listId = useId();
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const [text, setText] = useState(() => labelOf(value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Qiymat taşqaridan özgarsa (qoralama, boşqa maydon), matn ham yangilanadi
  useEffect(() => { if (!open) setText(labelOf(value)); }, [value, open]);

  const query = open && text !== labelOf(value) ? text : '';
  const results = useMemo(() => {
    const tokens = foldScript(query).replace(/[—–-]/g, ' ').split(/\s+/).filter(Boolean);
    const typedCode = asCode(query);
    let list = INDEX;
    if (tokens.length) {
      list = INDEX.filter((s) => tokens.every((t) => s.key.includes(t)) || (typedCode && s.code === typedCode));
      // Tanlangan fan sohasidagilar birinçi
      if (field) list = [...list.filter((s) => s.code.startsWith(field)), ...list.filter((s) => !s.code.startsWith(field))];
    } else if (field) {
      list = INDEX.filter((s) => s.code.startsWith(field));
    }
    return list.slice(0, LIMIT);
  }, [query, field]);

  const custom = !strict && (CODE_RE.test(query.trim()) ? query.trim() : asCode(query));
  const options = custom && !SPECIALTY[custom] ? [...results, { code: custom, name: '', custom: true }] : results;

  useEffect(() => { setActive(0); }, [query, field]);
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const choose = (opt) => {
    onChange(opt.code);
    setText(labelOf(opt.code));
    setOpen(false);
  };
  const close = () => { setOpen(false); setText(labelOf(value)); };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, options.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') {
      // Forma yuborilmasin: Enter faqat tanlaydi
      e.preventDefault();
      if (open && options[active]) choose(options[active]);
      else setOpen(true);
    } else if (e.key === 'Escape') { if (open) { e.preventDefault(); close(); } }
  };

  const fieldLabel = field && SCIENCE_FIELD[field] ? L(SCIENCE_FIELD[field].label) : '';
  return (
    <div className={`xp-pick${open ? ' is-open' : ''}${value ? ' has-value' : ''}`}>
      <span className="xp-pick__box">
        <Icon name="search" size="sm" />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={text}
          placeholder={L(placeholder)}
          onChange={(e) => { setText(e.target.value); setOpen(true); }}
          onFocus={(e) => { setOpen(true); e.target.select(); }}
          onBlur={close}
          onKeyDown={onKeyDown}
          {...aria}
        />
        {value && (
          <button
            type="button" className="xp-pick__clear" aria-label={L('Tozalaş')}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { onChange(''); setText(''); inputRef.current?.focus(); }}
          >
            <Icon name="close" size="sm" />
          </button>
        )}
      </span>
      {open && (
        <ul ref={listRef} id={listId} role="listbox" className="xp-pick__list" onMouseDown={(e) => e.preventDefault()}>
          {!query && fieldLabel && <li className="xp-pick__group" role="presentation">{fieldLabel}</li>}
          {options.map((o, i) => (
            <li
              key={o.code + (o.custom ? '*' : '')}
              id={`${listId}-${i}`}
              data-i={i}
              role="option"
              aria-selected={i === active}
              className={`${i === active ? 'is-active' : ''}${o.code === value ? ' is-chosen' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(o)}
            >
              <code>{o.code}</code>
              <span>{o.custom ? L('Röyxatda yöq — nomini qölda kiritaman') : L(o.name)}</span>
              {o.code === value && <Icon name="check" size="sm" />}
            </li>
          ))}
          {!options.length && <li className="xp-pick__empty" role="presentation">{L('Heç narsa topilmadi. Şifrni (masalan 08.00.01) yoki nomidan bir söz yozing')}</li>}
          {results.length === LIMIT && <li className="xp-pick__more" role="presentation">{L('Natijalar köp: aniqroq yozing')}</li>}
        </ul>
      )}
    </div>
  );
}
