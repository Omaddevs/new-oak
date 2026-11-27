import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../Icon';
import { ORG } from '../../data/content';
import { t } from '../../i18n';
import { PORTAL_HREF, STATUS_HREF } from './meta';
import { CORRUPTION_OPTIONS } from '../../data/corruption';
import '../../styles/corruption.css';

const NEVER_KEY = 'oak-kp-popup-never';  // "Boshqa ko'rsatilmasin": muddati (ms)
const NEVER_DAYS = 30;
const LEAVE_MS = 320;

const read = (store, key) => { try { return window[store].getItem(key); } catch { return null; } };
const write = (store, key, v) => { try { window[store].setItem(key, v); } catch { /* maxfiy rejim */ } };

function wanted(pathname) {
  if (!CORRUPTION_OPTIONS.popupEnabled) return false; // admin panelda o'chirilgan
  if (pathname.startsWith(PORTAL_HREF)) return false;
  // Har bir sahifa yuklanishida (refresh ham) chiqadi; faqat "Boshqa ko'rsatilmasin" to'xtatadi
  return Number(read('localStorage', NEVER_KEY) || 0) < Date.now();
}

/** Saytga kirganda bir marta: korrupsiya haqida xabar berish portaliga taklif. X, Esc yoki fon bilan yopiladi */
export default function CorruptionPopup() {
  const { pathname } = useLocation();
  const [state, setState] = useState('hidden'); // hidden | open | leaving
  const boxRef = useRef(null);
  const prevFocus = useRef(null);

  useEffect(() => {
    if (state !== 'hidden' || !wanted(pathname)) return undefined;
    // Kechikish admin panelda sozlanadi (soniya): sahifa ochilib, ko'z o'rgangandan keyin
    const delay = Math.min(30, Math.max(0, Number(CORRUPTION_OPTIONS.popupDelay) || 0)) * 1000;
    // Rasm oldindan yuklanadi: oyna rasm bilan birga, "sakrashsiz" ochilsin (sekin internetda ko'pi bilan 4 s kutiladi)
    let waited = false;
    let loaded = false;
    const show = () => { if (waited && loaded && wanted(window.location.pathname)) setState('open'); };
    const img = new Image();
    img.decoding = 'async';
    img.onload = img.onerror = () => { loaded = true; show(); };
    img.src = CORRUPTION_OPTIONS.popupImage || '/corruption-popup.jpg';
    const cap = setTimeout(() => { loaded = true; show(); }, delay + 4000);
    const timer = setTimeout(() => { waited = true; show(); }, delay);
    return () => { clearTimeout(timer); clearTimeout(cap); img.onload = img.onerror = null; };
  }, [pathname, state]);

  const close = useCallback((never) => {
    if (never === true) write('localStorage', NEVER_KEY, String(Date.now() + NEVER_DAYS * 864e5));
    setState('leaving');
    setTimeout(() => setState('gone'), LEAVE_MS);
  }, []);

  // Fokus oyna ichida, Esc yopadi, orqa fon aylanmaydi; yopilganda fokus joyiga qaytadi
  useEffect(() => {
    if (state !== 'open') return undefined;
    prevFocus.current = document.activeElement;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = 'hidden';
    requestAnimationFrame(() => boxRef.current?.querySelector('.kpp__go')?.focus({ preventScroll: true }));
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      const items = [...(boxRef.current?.querySelectorAll('a, button') ?? [])];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      html.style.overflow = overflow;
      prevFocus.current?.focus?.({ preventScroll: true });
    };
  }, [state, close]);

  // Boshqa sahifaga o'tilsa (masalan, portal tugmasi) oyna yopiladi
  useEffect(() => { if (state === 'open' && pathname.startsWith(PORTAL_HREF)) close(); }, [pathname, state, close]);

  if (state === 'hidden' || state === 'gone') return null;

  return (
    <div className={`kpp${state === 'leaving' ? ' is-leaving' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="kpp__box" role="dialog" aria-modal="true" aria-labelledby="kpp-title" aria-describedby="kpp-text" ref={boxRef}>
        <figure className="kpp__media">
          <img src={CORRUPTION_OPTIONS.popupImage || '/corruption-popup.jpg'} alt={t('kp.pop.imgAlt')} width="1100" height="527" decoding="async" />
        </figure>

        <div className="kpp__body">
          <button type="button" className="kpp__x" onClick={() => close()} aria-label={t('close')} title={t('close')}>
            <Icon name="close" />
          </button>

          <p className="kpp__label"><Icon name="shield" size="sm" />{t('kp.section')}</p>
          <h2 id="kpp-title" className="kpp__title">{t('kp.pop.title')}</h2>
          <p id="kpp-text" className="kpp__text">{t('kp.pop.text')}</p>

          <ul className="kpp__list">
            <li><Icon name="check" size="sm" />{t('kp.cta.f1')}</li>
            <li><Icon name="check" size="sm" />{t('kp.cta.f2')}</li>
            <li><Icon name="check" size="sm" />{t('kp.cta.f3')}</li>
          </ul>

          <div className="kpp__actions">
            <Link to={PORTAL_HREF} className="kpp__go" onClick={() => close()}>{t('kp.cta.btn')}<Icon name="arrowR" size="sm" /></Link>
            <Link to={STATUS_HREF} className="kpp__alt" onClick={() => close()}>{t('kp.tab.check')}</Link>
          </div>

          <div className="kpp__foot">
            <a href={ORG.trustPhoneHref} className="kpp__phone"><Icon name="phone" size="sm" />{t('kp.hotline')}: +998 {ORG.trustPhone}</a>
            <button type="button" className="kpp__never" onClick={() => close(true)}>{t('kp.pop.never')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
