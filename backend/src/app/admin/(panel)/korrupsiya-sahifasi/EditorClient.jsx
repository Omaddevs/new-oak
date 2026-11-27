'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAdmin } from '@/components/AdminShell';
import { FileField } from '@/components/MediaPicker';
import { Icon, LoadState, Modal, PageHead, api, useDirtyGuard, useFeedback } from '@/components/ui';
import { DEFAULTS, FIELDS, GROUPS, LANGS, OPTIONS_DEFAULT } from '@/lib/corruption-page-defaults';
import { assetUrl, fmtDateTime } from '@/lib/format';
import './editor.css';

const LANG_LABEL = { uz: 'Özbekça', ru: 'Русский', en: 'English' };
const clone = (v) => JSON.parse(JSON.stringify(v));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Bazadagi qiymat → formadagi to'liq qiymatlar (bo'sh joylar standart matn bilan) */
function toForm(value) {
  const texts = {};
  for (const f of FIELDS) {
    texts[f.key] = {};
    for (const l of LANGS) texts[f.key][l] = clone(value?.texts?.[f.key]?.[l] ?? DEFAULTS[f.key][l]);
  }
  return { texts, options: { ...OPTIONS_DEFAULT, ...(value?.options ?? {}) } };
}

const isChanged = (key, lang, v) => !same(v, DEFAULTS[key][lang]);

/* ---------- Maydonlar ---------- */
function Counter({ n, max }) {
  return <small className={`ce-count${n > max * 0.9 ? ' is-near' : ''}`}>{n} / {max}</small>;
}

function ListEditor({ field, value, onChange }) {
  const set = (i, v) => onChange(value.map((x, j) => (j === i ? v : x)));
  const move = (i, d) => { const n = [...value]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  return (
    <div className="ce-list">
      {value.map((item, i) => (
        <div key={i} className="ce-list__row">
          <span className="ce-list__n">{i + 1}</span>
          <input className="a-input" value={item} maxLength={field.max} onChange={(e) => set(i, e.target.value)} aria-label={`${field.label} ${i + 1}`} />
          <ItemTools i={i} last={value.length - 1} onMove={move} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
        </div>
      ))}
      {value.length < field.items && (
        <button type="button" className="ce-add" onClick={() => onChange([...value, ''])}><Icon name="plus" />Bosqiç qöşiş</button>
      )}
    </div>
  );
}

function PairsEditor({ field, value, onChange }) {
  const set = (i, k, v) => onChange(value.map((p, j) => (j === i ? (k ? [p[0], v] : [v, p[1]]) : p)));
  const move = (i, d) => { const n = [...value]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  return (
    <div className="ce-pairs">
      {value.map(([a, b], i) => (
        <div key={i} className="ce-pair">
          <div className="ce-pair__head">
            <span className="ce-list__n">{i + 1}</span>
            <input className="a-input ce-pair__a" value={a} maxLength={300} onChange={(e) => set(i, 0, e.target.value)} placeholder={field.a} aria-label={`${field.a} ${i + 1}`} />
            <ItemTools i={i} last={value.length - 1} onMove={move} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
          </div>
          {field.long ? (
            <textarea className="a-input ce-pair__b" rows={3} value={b} maxLength={field.max} onChange={(e) => set(i, 1, e.target.value)} placeholder={field.b} aria-label={`${field.b} ${i + 1}`} />
          ) : (
            <input className="a-input ce-pair__b" value={b} maxLength={field.max} onChange={(e) => set(i, 1, e.target.value)} placeholder={field.b} aria-label={`${field.b} ${i + 1}`} />
          )}
        </div>
      ))}
      {value.length < field.items && (
        <button type="button" className="ce-add" onClick={() => onChange([...value, ['', '']])}><Icon name="plus" />{field.long ? 'Savol qöşiş' : 'Qator qöşiş'}</button>
      )}
    </div>
  );
}

function ItemTools({ i, last, onMove, onRemove }) {
  return (
    <span className="ce-tools">
      <button type="button" className="a-iconbtn" onClick={() => onMove(i, -1)} disabled={i === 0} aria-label="Yuqoriga" title="Yuqoriga"><Icon name="up" /></button>
      <button type="button" className="a-iconbtn" onClick={() => onMove(i, 1)} disabled={i === last} aria-label="Pastga" title="Pastga"><Icon name="down" /></button>
      <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={onRemove} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
    </span>
  );
}

function FieldBox({ field, lang, value, onChange }) {
  const changed = isChanged(field.key, lang, value);
  const id = `ce-${field.key}-${lang}`;
  const empty = Array.isArray(value) ? !value.length : !String(value).trim();
  return (
    <div className={`ce-field${changed ? ' is-changed' : ''}`}>
      <div className="ce-field__head">
        <label htmlFor={id}>{field.label}</label>
        {changed && <span className="ce-tag">Özgartirilgan</span>}
        {changed && (
          <button type="button" className="ce-reset" onClick={() => onChange(clone(DEFAULTS[field.key][lang]))} title="Standart matnni qaytariş">
            <Icon name="restore" />Standart
          </button>
        )}
      </div>
      {field.type === 'text' && (
        <>
          <input id={id} className="a-input" value={value} maxLength={field.max} onChange={(e) => onChange(e.target.value)} />
          <Counter n={value.length} max={field.max} />
        </>
      )}
      {field.type === 'textarea' && (
        <>
          <textarea id={id} className="a-input" rows={4} value={value} maxLength={field.max} onChange={(e) => onChange(e.target.value)} />
          <Counter n={value.length} max={field.max} />
        </>
      )}
      {field.type === 'list' && <ListEditor field={field} value={value} onChange={onChange} />}
      {field.type === 'pairs' && <PairsEditor field={field} value={value} onChange={onChange} />}
      {empty && <small className="ce-hint"><Icon name="info" />Böş qoldirilsa, saytda standart matn körinadi</small>}
    </div>
  );
}

/* ---------- Oyna ko'rinishi (jonli) ---------- */
function PopupPreview({ texts, options, lang }) {
  const tx = (k) => texts[k][lang] || DEFAULTS[k][lang];
  return (
    <div className={`ce-preview${options.popupEnabled ? '' : ' is-off'}`} aria-label="Oyna körinişi">
      <div className="ce-preview__media">{options.popupImage && <img src={assetUrl(options.popupImage)} alt="" />}</div>
      <div className="ce-preview__body">
        <span className="ce-preview__label"><Icon name="shield" />{lang === 'ru' ? 'Антикоррупция' : lang === 'en' ? 'Anti-corruption' : 'Antikorrupsiya'}</span>
        <b>{tx('kp.pop.title')}</b>
        <p>{tx('kp.pop.text')}</p>
        <span className="ce-preview__btn">{lang === 'ru' ? 'Сообщить' : lang === 'en' ? 'Report' : 'Xabar beriş'}</span>
      </div>
      {!options.popupEnabled && <span className="ce-preview__off"><Icon name="eyeOff" />Oyna öçirilgan</span>}
    </div>
  );
}

function Switch({ checked, onChange, label, hint }) {
  return (
    <label className="ce-switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="ce-switch__track" aria-hidden="true" />
      <span className="ce-switch__text"><b>{label}</b>{hint && <small>{hint}</small>}</span>
    </label>
  );
}

/* ---------- Tarix ---------- */
function History({ items, onPick, onClose }) {
  return (
    <Modal title="Özgarişlar tarixi" onClose={onClose}>
      {items.length ? (
        <ul className="ce-history">
          {items.map((r) => (
            <li key={r.id}>
              <span><Icon name="clock" /><b>{fmtDateTime(r.created_at)}</b><small>{r.created_by ?? '—'} saqlaşidan oldingi holat</small></span>
              <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => onPick(r.id)}><Icon name="restore" />Yuklaş</button>
            </li>
          ))}
        </ul>
      ) : <p className="ce-muted">Hali tarix yöq: har saqlaşda oldingi holat şu yerga tuşadi.</p>}
    </Modal>
  );
}

export default function EditorClient() {
  const { siteUrl } = useAdmin();
  const { toast, confirm } = useFeedback();
  const [state, setState] = useState({ loading: true, error: null });
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(null);
  const [meta, setMeta] = useState({});
  const [lang, setLang] = useState('uz');
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState(false);

  const load = async () => {
    setState({ loading: true, error: null });
    try {
      const d = await api('/corruption-page');
      const f = toForm(d.value);
      setForm(f);
      setSaved(f);
      setMeta({ updatedBy: d.updatedBy, updatedAt: d.updatedAt, revisions: d.revisions ?? [] });
      setState({ loading: false, error: null });
    } catch (e) { setState({ loading: false, error: e.message }); }
  };
  useEffect(() => { load(); }, []);

  const dirty = Boolean(form && saved && !same(form, saved));
  useDirtyGuard(dirty);

  // Har bir til bo'yicha o'zgartirilgan maydonlar soni
  const changedByLang = useMemo(() => {
    if (!form) return {};
    return Object.fromEntries(LANGS.map((l) => [l, FIELDS.filter((f) => isChanged(f.key, l, form.texts[f.key][l])).length]));
  }, [form]);

  const setText = (key) => (v) => setForm((f) => ({ ...f, texts: { ...f.texts, [key]: { ...f.texts[key], [lang]: v } } }));
  const setOpt = (k) => (v) => setForm((f) => ({ ...f, options: { ...f.options, [k]: v } }));

  const save = async () => {
    setSaving(true);
    try {
      const r = await api('/corruption-page', { method: 'PUT', body: { value: form } });
      toast(r.unchanged ? 'Özgariş yöq' : 'Saqlandi. Saytda yangi matnlar körinadi');
      await load();
    } catch (e) { toast(e.message, 'err'); }
    setSaving(false);
  };

  const resetAll = async () => {
    const ok = await confirm({ title: 'Hammasini standartga qaytariş', text: 'Barça tillardagi matnlar va sozlamalar standart holatga qaytadi. Saqlaşdan oldin körib çiqişingiz mumkin.', action: 'Qaytariş' });
    if (ok) setForm(toForm(null));
  };

  const pickRevision = async (id) => {
    try {
      const d = await api(`/corruption-page?revision=${id}`);
      setForm(toForm(d.value));
      setHistory(false);
      toast('Tarixdagi nusxa yuklandi. Qaytariş uçun “Saqlaş”ni bosing');
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <div className="ce">
      <PageHead title="Korrupsiya sahifasi" desc="“Korrupsiya haqida xabar beriş” portali, saytga kirgandagi oyna va boş sahifadagi blok matnlari">
        <button type="button" className="a-btn a-btn--ghost" onClick={() => setHistory(true)} disabled={!form}><Icon name="clock" />Tarix{meta.revisions?.length ? ` (${meta.revisions.length})` : ''}</button>
        <a className="a-btn a-btn--ghost" href={`${siteUrl}/korrupsiya-haqida-xabar`} target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda köriş</a>
      </PageHead>

      <LoadState loading={state.loading} error={state.error} onRetry={load} empty={!form}>
        {form && (
          <div className="ce-layout">
            <nav className="ce-nav" aria-label="Bölimlar">
              <a href="#ce-settings"><Icon name="settings" />Sozlamalar</a>
              {GROUPS.map((g) => <a key={g.key} href={`#ce-${g.key}`}><Icon name={g.icon} />{g.label}</a>)}
              <button type="button" className="ce-nav__reset" onClick={resetAll}><Icon name="restore" />Hammasini standartga</button>
            </nav>

            <div className="ce-main">
              <div className="ce-langs" role="tablist" aria-label="Til">
                {LANGS.map((l) => (
                  <button key={l} type="button" role="tab" aria-selected={lang === l} className={lang === l ? 'is-on' : ''} onClick={() => setLang(l)}>
                    {LANG_LABEL[l]}{changedByLang[l] > 0 && <em title="Özgartirilgan maydonlar">{changedByLang[l]}</em>}
                  </button>
                ))}
                <small>{lang === 'uz' ? 'Kirill yozuvi (Ўзбекча) avtomatik olinadi' : 'Bu tildagi matnlar alohida: özbekçani özgartirsangiz, bu yerni ham yangilang'}</small>
              </div>

              <section className="ce-card" id="ce-settings">
                <header className="ce-card__head"><h2><Icon name="settings" />Sozlamalar</h2><small>Barça tillar uçun umumiy</small></header>
                <div className="ce-settings">
                  <Switch checked={form.options.popupEnabled} onChange={setOpt('popupEnabled')} label="Saytga kirgandagi oyna" hint="Har bir sahifa yuklanişida (refresh) çiqadi" />
                  <Switch checked={form.options.homeEnabled} onChange={setOpt('homeEnabled')} label="Boş sahifadagi blok" hint="“Korrupsiya haqida xabar beriş” bölimi" />
                  <div className="ce-field">
                    <div className="ce-field__head"><label htmlFor="ce-delay">Oyna çiqişidan oldingi kutiş</label></div>
                    <div className="ce-delay">
                      <input id="ce-delay" type="range" min="0" max="10" step="0.5" value={form.options.popupDelay} onChange={(e) => setOpt('popupDelay')(Number(e.target.value))} disabled={!form.options.popupEnabled} />
                      <b>{form.options.popupDelay} soniya</b>
                    </div>
                  </div>
                  <div className="ce-field">
                    <div className="ce-field__head">
                      <label htmlFor="ce-image">Oyna rasmi</label>
                      {form.options.popupImage !== OPTIONS_DEFAULT.popupImage && (
                        <button type="button" className="ce-reset" onClick={() => setOpt('popupImage')(OPTIONS_DEFAULT.popupImage)}><Icon name="restore" />Standart</button>
                      )}
                    </div>
                    <FileField id="ce-image" value={form.options.popupImage} onChange={setOpt('popupImage')} />
                    <small className="ce-hint"><Icon name="info" />Oq fonli, eni böyiga 2:1 ga yaqin rasm eng yaxşi körinadi</small>
                  </div>
                </div>
              </section>

              {GROUPS.map((g) => (
                <section key={g.key} className="ce-card" id={`ce-${g.key}`}>
                  <header className="ce-card__head"><h2><Icon name={g.icon} />{g.label}</h2><small>{g.hint}</small></header>
                  {g.key === 'popup' && <PopupPreview texts={form.texts} options={form.options} lang={lang} />}
                  <div className="ce-fields">
                    {FIELDS.filter((f) => f.group === g.key).map((f) => (
                      <FieldBox key={`${f.key}-${lang}`} field={f} lang={lang} value={form.texts[f.key][lang]} onChange={setText(f.key)} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </LoadState>

      {form && (
        <div className={`ce-bar${dirty ? ' is-dirty' : ''}`}>
          <span className="ce-bar__info">
            {dirty ? <><i className="ce-dot" />Saqlanmagan özgarişlar bor</> : (
              meta.updatedAt ? <>Oxirgi saqlaş: {fmtDateTime(meta.updatedAt)}{meta.updatedBy && ` · ${meta.updatedBy}`}</> : 'Standart matnlar işlatilmoqda'
            )}
          </span>
          {dirty && <button type="button" className="a-btn a-btn--ghost" onClick={() => setForm(saved)} disabled={saving}>Bekor qiliş</button>}
          <button type="button" className="a-btn" onClick={save} disabled={!dirty || saving}><Icon name={saving ? 'spin' : 'check'} spin={saving} />{saving ? 'Saqlanmoqda…' : 'Saqlaş'}</button>
        </div>
      )}

      {history && <History items={meta.revisions ?? []} onPick={pickRevision} onClose={() => setHistory(false)} />}
    </div>
  );
}
