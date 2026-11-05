import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { applySettings, FONT_SCALES, freshSettings, loadSettings, saveSettings } from './settings';
import { setTextScale } from './textScale';
import { configureSpeech, getSpeechState, speakText, speechSupported, stopSpeech, subscribeSpeech } from './speech';
import { attachKeyboardNav, attachVoiceInteraction } from './interactions';
import { T } from './strings';

const A11yContext = createContext(null);

export const useA11y = () => useContext(A11yContext);
export const useSpeechState = () => useSyncExternalStore(subscribeSpeech, getSpeechState, getSpeechState);

export function A11yProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(''); // aria-live orqali e'lon qilinadi
  const returnFocus = useRef(null);
  const cur = useRef(settings);
  cur.current = settings;
  const { pathname } = useLocation();

  // Ko'rinish + saqlash
  useEffect(() => {
    applySettings(settings);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    setTextScale(settings.fontScale);
  }, [settings.fontScale]);

  useEffect(() => {
    configureSpeech({ rate: settings.rate, lang: settings.voiceLang, gender: settings.voiceGender });
  }, [settings.rate, settings.voiceLang, settings.voiceGender]);

  useEffect(() => {
    if (!settings.voice || !speechSupported) return undefined;
    return attachVoiceInteraction({ hover: settings.hoverRead });
  }, [settings.voice, settings.hoverRead]);

  useEffect(() => {
    if (!settings.keyboardNav) return undefined;
    return attachKeyboardNav();
  }, [settings.keyboardNav]);

  // Kontent o'chirilganda — ijro etilayotgan videolar ham to'xtatiladi
  useEffect(() => {
    if (settings.embeds) return;
    document.querySelectorAll('#root video').forEach((v) => v.pause());
  }, [settings.embeds, pathname]);

  // Sahifa almashganda eski sahifani o'qish to'xtaydi (elementlari endi yo'q)
  useEffect(() => {
    if (getSpeechState().source === 'page') stopSpeech();
  }, [pathname]);

  useEffect(() => () => stopSpeech(), []);

  const update = useCallback((patch) => setSettings((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })), []);

  const openToolbar = useCallback((trigger) => {
    returnFocus.current = trigger || document.activeElement;
    setOpen(true);
  }, []);

  const closeToolbar = useCallback(() => {
    setOpen(false);
    const el = returnFocus.current;
    // Fokus panelni ochgan tugmaga qaytadi (u ko'rinmasa — suzuvchi tugmaga)
    requestAnimationFrame(() => {
      const ok = el?.isConnected && el.getClientRects().length;
      (ok ? el : document.querySelector('.a11y-fab'))?.focus();
    });
  }, []);

  const toggleToolbar = useCallback((trigger) => (open ? closeToolbar() : openToolbar(trigger)), [open, openToolbar, closeToolbar]);

  // Alt + Shift + A — har doim ishlaydi
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyA') {
        e.preventDefault();
        toggleToolbar(document.activeElement);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [toggleToolbar]);

  const stepFont = useCallback((dir) => {
    const i = FONT_SCALES.indexOf(cur.current.fontScale);
    const next = dir === 0 ? 1 : FONT_SCALES[Math.min(FONT_SCALES.length - 1, Math.max(0, i + dir))];
    setSettings((s) => ({ ...s, fontScale: next }));
    setMessage(T.status.font(Math.round(next * 100)));
  }, []);

  const toggleVoice = useCallback(() => {
    const voice = !cur.current.voice;
    if (voice) speakText(T.speech.enabled, { source: 'announce' });
    else stopSpeech();
    setSettings((s) => ({ ...s, voice }));
  }, []);

  // "Oddiy ko'rinish": ovoz to'xtaydi va barcha sozlamalar standartga qaytadi
  const restore = useCallback(() => {
    stopSpeech();
    setSettings(freshSettings());
    setMessage(T.status.restore);
  }, []);

  const value = useMemo(
    () => ({ settings, update, stepFont, toggleVoice, restore, open, openToolbar, closeToolbar, toggleToolbar, message, setMessage }),
    [settings, update, stepFont, toggleVoice, restore, open, openToolbar, closeToolbar, toggleToolbar, message]
  );

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}
