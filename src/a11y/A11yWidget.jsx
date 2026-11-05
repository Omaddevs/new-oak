import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../components/Icon';
import { useA11y, useSpeechState } from './A11yProvider';
import { isCustomized, FONT_SCALES, FONT_FAMILIES, VOICE_LANGS, VOICE_GENDERS } from './settings';
import { pauseSpeech, resumeSpeech, speakText, speechSupported, stopSpeech } from './speech';
import { readPage, readSelectionText } from './interactions';
import { T } from './strings';

const COLORS = ['default', 'contrast', 'mono', 'dark', 'sepia'];
const IMAGES = [
  ['on', 'image'],
  ['off', 'imageOff'],
  ['gray', 'contrast'],
];

/* ---------- Kichik qayta ishlatiladigan boshqaruv elementlari ---------- */

function Group({ title, children, className = '' }) {
  const id = useId();
  return (
    <div className={`a11y-group ${className}`} role="group" aria-labelledby={id}>
      <p className="a11y-group__title" id={id}>{title}</p>
      <div className="a11y-group__row">{children}</div>
    </div>
  );
}

function Btn({ label, pressed, icon, children, className = '', ...rest }) {
  return (
    <button
      type="button"
      className={`a11y-btn ${pressed ? 'is-on' : ''} ${className}`}
      aria-pressed={pressed === undefined ? undefined : !!pressed}
      aria-label={label}
      title={label}
      {...rest}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

function Switch({ label, hint, checked, onChange, disabled }) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={hint ? id : undefined}
      className="a11y-switch"
      onClick={() => onChange(!checked)}
      disabled={disabled}
    >
      <span className="a11y-switch__text">
        {label}
        {hint && <small id={id}>{hint}</small>}
      </span>
      <span className="a11y-switch__track" aria-hidden="true" />
    </button>
  );
}

function Segmented({ label, hint, options, value, onChange, inline = false }) {
  const id = useId();
  return (
    <div className={`a11y-field ${inline ? 'a11y-field--inline' : ''}`}>
      <p className={`a11y-field__label ${inline ? 'a11y-sr' : ''}`} id={id}>{label}</p>
      <div className="a11y-seg" role="group" aria-labelledby={id} title={hint}>
        {options.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={value === v} className={value === v ? 'is-on' : ''} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Ovoz boshqaruvi (panel va "dock" uchun umumiy) ---------- */

function SpeechControls({ compact = false }) {
  const sp = useSpeechState();
  const busy = sp.status !== 'idle';
  return (
    <>
      {!busy && !compact && <Btn icon="play" label={T.speech.readPage} onClick={readPage}>{T.speech.readPage}</Btn>}
      {sp.status === 'speaking' && <Btn icon="pause" label={T.speech.pause} onClick={pauseSpeech} />}
      {sp.status === 'paused' && <Btn icon="play" label={T.speech.resume} onClick={resumeSpeech} />}
      {busy && <Btn icon="stop" label={T.speech.stop} onClick={stopSpeech} />}
    </>
  );
}

/* ---------- Panel ---------- */

function Toolbar() {
  const a = useA11y();
  const s = a.settings;
  const [more, setMore] = useState(false);
  const panel = useRef(null);
  const lastSel = useRef('');

  // Ochilganda fokus panelga o'tadi; Esc yopadi
  useEffect(() => {
    if (!a.open) return undefined;
    const t = setTimeout(() => panel.current?.querySelector('button')?.focus(), 60);
    const onKey = (e) => {
      if (e.key === 'Escape') a.closeToolbar();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [a.open, a.closeToolbar]);

  // Panel tugmasini bosganda belgilangan matn yo'qolishi mumkin — oxirgisini eslab qolamiz
  useEffect(() => {
    const onSel = () => {
      const sel = window.getSelection();
      const text = sel?.toString().trim();
      if (text && !panel.current?.contains(sel.anchorNode)) lastSel.current = text;
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, []);

  const pct = Math.round(s.fontScale * 100);
  const levels = T.text.levels.map((t, i) => [i, t]);
  const langs = VOICE_LANGS.map((l) => [l, T.speech.langs[l]]);
  const setLang = (v) => a.update({ voiceLang: v });

  return (
    <section
      id="a11y-panel"
      ref={panel}
      className={`a11y-bar ${a.open ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="a11y-title"
      data-a11y-ui=""
    >
      <div className="a11y-bar__inner">
        <div className="a11y-bar__head">
          <h2 id="a11y-title" className="a11y-bar__title"><Icon name="access" />{T.title}</h2>
          <div className="a11y-bar__actions">
            <button type="button" className="a11y-link" onClick={a.restore} title={T.restoreHint} aria-label={T.restoreHint}>
              <Icon name="reset" /><span>{T.restore}</span>
            </button>
            <button type="button" className="a11y-close" onClick={a.closeToolbar} aria-label={T.close} title={T.close}>
              <Icon name="close" />
            </button>
          </div>
        </div>

        <div className="a11y-bar__main">
          <Group title={T.font.title}>
            <Btn label={T.font.dec} onClick={() => a.stepFont(-1)} disabled={s.fontScale === FONT_SCALES[0]}>A−</Btn>
            <Btn label={T.font.reset} className="a11y-btn--value" onClick={() => a.stepFont(0)}>{pct}%</Btn>
            <Btn label={T.font.inc} onClick={() => a.stepFont(1)} disabled={s.fontScale === FONT_SCALES.at(-1)}>A+</Btn>
          </Group>

          <Group title={T.colors.title}>
            {COLORS.map((c) => (
              <Btn key={c} label={T.colors[c]} pressed={s.color === c} className={`a11y-swatch a11y-swatch--${c}`} onClick={() => a.update({ color: c })}>
                <span aria-hidden="true">Aa</span>
              </Btn>
            ))}
          </Group>

          <Group title={T.images.title}>
            {IMAGES.map(([m, icon]) => (
              <Btn key={m} icon={icon} label={T.images[m]} pressed={s.images === m} onClick={() => a.update({ images: m })} />
            ))}
          </Group>

          <Group title={T.speech.title} className="a11y-group--speech">
            {speechSupported ? (
              <>
                <Btn icon={s.voice ? 'volume' : 'volumeOff'} label={T.speech.assistant} pressed={s.voice} onClick={a.toggleVoice} />
                <SpeechControls />
                <Segmented inline label={T.speech.lang} hint={T.speech.langHint} options={langs} value={s.voiceLang} onChange={setLang} />
              </>
            ) : (
              <p className="a11y-note">{T.speech.unsupported}</p>
            )}
          </Group>

          <Group title={T.settings}>
            <Btn icon="sliders" label={T.more} aria-expanded={more} aria-controls="a11y-more" className={`a11y-btn--more ${more ? 'is-open' : ''}`} onClick={() => setMore((v) => !v)}>
              {T.moreShort}
              <Icon name="chevron" size="sm" />
            </Btn>
          </Group>
        </div>

        <div id="a11y-more" className="a11y-bar__more" hidden={!more}>
          <div className="a11y-card">
            <h3><Icon name="text" />{T.text.title}</h3>
            <Segmented label={T.text.line} options={levels} value={s.lineSpacing} onChange={(v) => a.update({ lineSpacing: v })} />
            <Segmented label={T.text.letter} options={levels} value={s.letterSpacing} onChange={(v) => a.update({ letterSpacing: v })} />
            <Segmented label={T.text.word} options={levels} value={s.wordSpacing} onChange={(v) => a.update({ wordSpacing: v })} />
            <Segmented
              label={T.text.family}
              options={FONT_FAMILIES.map((f) => [f, T.text.families[f]])}
              value={s.fontFamily}
              onChange={(v) => a.update({ fontFamily: v })}
            />
            <Switch label={T.text.links} checked={s.underlineLinks} onChange={(v) => a.update({ underlineLinks: v })} />
            <Switch label={T.text.headings} checked={s.highlightHeadings} onChange={(v) => a.update({ highlightHeadings: v })} />
            <Switch label={T.text.interactive} checked={s.highlightInteractive} onChange={(v) => a.update({ highlightInteractive: v })} />
            <Switch label={T.text.left} checked={s.alignLeft} onChange={(v) => a.update({ alignLeft: v })} />
          </div>

          <div className="a11y-card">
            <h3><Icon name="volume" />{T.speech.assistant}</h3>
            {speechSupported ? (
              <>
                <Switch label={T.speech.assistant} hint={T.speech.assistantHint} checked={s.voice} onChange={a.toggleVoice} />
                <Switch label={T.speech.hover} hint={T.speech.hoverHint} checked={s.hoverRead} disabled={!s.voice} onChange={(v) => a.update({ hoverRead: v })} />
                <div className="a11y-field">
                  <label className="a11y-field__label" htmlFor="a11y-rate">
                    {T.speech.rate} <output htmlFor="a11y-rate">{s.rate.toFixed(1)}×</output>
                  </label>
                  <input id="a11y-rate" type="range" min="0.5" max="2" step="0.1" value={s.rate} onChange={(e) => a.update({ rate: Number(e.target.value) })} />
                </div>
                <Segmented label={T.speech.lang} options={langs} value={s.voiceLang} onChange={setLang} />
                <p className="a11y-note">{T.speech.langHint}</p>
                <Segmented
                  label={T.speech.gender}
                  options={VOICE_GENDERS.map((g) => [g, T.speech.genders[g]])}
                  value={s.voiceGender}
                  onChange={(v) => a.update({ voiceGender: v })}
                />
                <div className="a11y-card__btns">
                  <button type="button" className="a11y-chip" onClick={() => readSelectionText(window.getSelection()?.toString() || lastSel.current) || a.setMessage(T.speech.noSelection)}>
                    <Icon name="cursor" />{T.speech.readSelection}
                  </button>
                  <button type="button" className="a11y-chip" onClick={() => {
                      const lang = s.voiceLang === 'auto' ? 'uz' : s.voiceLang;
                      speakText(T.speech.testText[lang], { lang });
                    }}>
                    <Icon name="play" />{T.speech.test}
                  </button>
                </div>
              </>
            ) : (
              <p className="a11y-note">{T.speech.unsupported}</p>
            )}
          </div>

          <div className="a11y-card">
            <h3><Icon name="sliders" />{T.extra.title}</h3>
            <Switch label={T.extra.embeds} checked={s.embeds} onChange={(v) => a.update({ embeds: v })} />
            <Switch label={T.extra.motion} checked={s.noMotion} onChange={(v) => a.update({ noMotion: v })} />
            <Switch label={T.extra.focus} checked={s.focusRing} onChange={(v) => a.update({ focusRing: v })} />
            <Switch label={T.extra.keyboard} checked={s.keyboardNav} onChange={(v) => a.update({ keyboardNav: v })} />
            {s.keyboardNav && (
              <dl className="a11y-keys">
                {T.extra.shortcuts.map(([k, d]) => (
                  <div key={k}><dt><kbd>{k}</kbd></dt><dd>{d}</dd></div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
      <p className="a11y-sr" role="status" aria-live="polite">{a.message}</p>
    </section>
  );
}

/* ---------- Belgilangan matn uchun "o'qish" tugmasi ---------- */

function SelectionReader() {
  const [pos, setPos] = useState(null);
  const text = useRef('');
  useEffect(() => {
    let t = 0;
    const update = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const sel = window.getSelection();
        const str = sel?.toString().trim();
        const node = sel?.anchorNode;
        if (!str || str.length < 2 || !sel.rangeCount || node?.parentElement?.closest('[data-a11y-ui]')) {
          setPos(null);
          return;
        }
        const r = sel.getRangeAt(0).getBoundingClientRect();
        text.current = str;
        setPos({ x: Math.min(window.innerWidth - 60, Math.max(8, r.right - 20)), y: r.bottom + 8 > window.innerHeight - 50 ? r.top - 48 : r.bottom + 8 });
      }, 220);
    };
    const hide = () => setPos(null);
    document.addEventListener('selectionchange', update);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      clearTimeout(t);
      document.removeEventListener('selectionchange', update);
      window.removeEventListener('scroll', hide);
    };
  }, []);
  if (!pos) return null;
  return (
    <button
      type="button"
      className="a11y-selread"
      style={{ left: pos.x, top: pos.y }}
      onMouseDown={(e) => e.preventDefault()} // belgilash yo'qolmasin
      onClick={() => readSelectionText(text.current)}
      data-a11y-ui=""
    >
      <Icon name="volume" />{T.speech.readThis}
    </button>
  );
}

/* ---------- O'qilayotgan element ramkasi (DOM'ga tegmasdan, ustidan chiziladi) ---------- */

function SpeakFrame() {
  const { element } = useSpeechState();
  const [rect, setRect] = useState(null);
  useEffect(() => {
    if (!element?.isConnected) {
      setRect(null);
      return undefined;
    }
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = element.getBoundingClientRect();
        setRect(r.width && r.height ? { top: r.top - 4, left: r.left - 4, width: r.width + 8, height: r.height + 8 } : null);
      });
    };
    measure();
    const r = element.getBoundingClientRect();
    if (r.bottom < 80 || r.top > window.innerHeight - 40) {
      element.scrollIntoView({ block: 'center', behavior: document.documentElement.classList.contains('a11y-no-motion') ? 'auto' : 'smooth' });
    }
    window.addEventListener('scroll', measure, { passive: true, capture: true });
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', measure, { capture: true });
      window.removeEventListener('resize', measure);
    };
  }, [element]);
  if (!rect) return null;
  return <div className="a11y-frame" style={rect} aria-hidden="true" />;
}

/* ---------- Suzuvchi tugma + o'qish paytidagi mini-boshqaruv ---------- */

function Fab() {
  const a = useA11y();
  const sp = useSpeechState();
  const busy = sp.status !== 'idle';
  const changed = isCustomized(a.settings);
  return (
    <div className="a11y-dock" data-a11y-ui="">
      <button
        type="button"
        className={`a11y-fab ${a.open ? 'is-active' : ''} ${changed || a.open ? '' : 'a11y-fab--idle'}`}
        onClick={(e) => a.toggleToolbar(e.currentTarget)}
        aria-label={T.open}
        aria-expanded={a.open}
        aria-controls="a11y-panel"
        title={`${T.title} (Alt+Shift+A)`}
      >
        <Icon name="eye" />
        {changed && <span className="a11y-fab__dot" aria-hidden="true" />}
      </button>
      {busy && !a.open && (
        <div className="a11y-player" role="group" aria-label={T.speech.title}>
          <span className="a11y-player__wave" aria-hidden="true"><i /><i /><i /></span>
          <span className="a11y-sr">{sp.status === 'paused' ? T.speech.paused : T.speech.speaking}</span>
          <SpeechControls compact />
        </div>
      )}
    </div>
  );
}

export default function A11yWidget() {
  const { settings } = useA11y();
  return createPortal(
    <div className="a11y-ui" data-a11y-ui="">
      <Toolbar />
      <Fab />
      {settings.voice && speechSupported && <SelectionReader />}
      <SpeakFrame />
    </div>,
    document.body
  );
}

/** "Asosiy kontentga o'tish" havolasi — App boshida turadi */
export function SkipLink() {
  return (
    <a
      className="a11y-skip"
      href="#main"
      onClick={(e) => {
        const main = document.getElementById('main');
        if (!main) return;
        e.preventDefault();
        main.focus();
        main.scrollIntoView();
      }}
    >
      {T.skip}
    </a>
  );
}
