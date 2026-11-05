// Ovozli yordamchi va klaviatura yordamchisi uchun hujjat darajasidagi tinglovchilar.
// Har bir attach* funksiyasi tozalovchi (detach) funksiya qaytaradi — xotira oqishi bo'lmasligi uchun.

import { collectSegments, describe, detectLang, FIELD_SELECTOR, INTERACTIVE_SELECTOR } from './text';
import { getSpeechState, speakSegments, speakText, stopSpeech } from './speech';

const inUI = (el) => !!el?.closest?.('[data-a11y-ui]');
const contentRoot = () => document.getElementById('root');
const BIG = /^(MAIN|BODY|HTML|HEADER|FOOTER|NAV)$/;

/** Element (yoki uning matn bloklari) ni o'qish */
export function readElement(el, source = 'element') {
  if (!el || el.id === 'root' || BIG.test(el.tagName)) return false;
  return speakSegments(collectSegments(el), source);
}

/** Asosiy kontentni boshidan o'qish */
export function readPage() {
  const main = document.querySelector('main') || contentRoot();
  return main ? speakSegments(collectSegments(main), 'page') : false;
}

export function readSelectionText(text) {
  const t = (text || '').trim();
  return t ? speakText(t, { lang: detectLang(t), source: 'selection' }) : false;
}

// Bitta harakat (masalan, bosish → fokus) ikki marta e'lon qilinmasligi uchun
let last = { el: null, t: 0 };
function announce(el) {
  const now = Date.now();
  if (last.el === el && now - last.t < 900) return;
  last = { el, t: now };
  const text = describe(el);
  if (text) speakText(text, { el, source: 'announce' });
}

/** Bosilgan joydagi "ma'noli" kontent bloki */
function contentBlockAt(target) {
  let el = target.nodeType === 1 ? target : target.parentElement;
  while (el && el.id !== 'root') {
    const d = getComputedStyle(el).display;
    if (!d.startsWith('inline') && d !== 'contents') return BIG.test(el.tagName) ? null : el;
    el = el.parentElement;
  }
  return null;
}

function handleTarget(target, how) {
  if (!target || inUI(target) || !contentRoot()?.contains(target)) return;
  const interactive = target.closest(INTERACTIVE_SELECTOR);
  if (interactive) {
    if (how === 'click' && interactive.matches(FIELD_SELECTOR)) return; // maydonlar fokusda e'lon qilinadi
    announce(interactive);
    return;
  }
  if (target.tagName === 'IMG' && target.alt) {
    readElement(target, how);
    return;
  }
  const block = contentBlockAt(target);
  if (block && block !== getSpeechState().element) readElement(block, how);
}

export function attachVoiceInteraction({ hover = false } = {}) {
  const onClick = (e) => {
    if (window.getSelection()?.toString().trim()) return; // matn belgilanmoqda — tanlov tugmasi bor
    handleTarget(e.target, 'click');
  };

  const onFocus = (e) => {
    const el = e.target;
    if (!(el instanceof Element) || inUI(el)) return;
    // Sichqoncha bilan bosilganda click hodisasi e'lon qiladi; bu yerda klaviatura va maydonlar
    if (el.matches(FIELD_SELECTOR) || (el.matches(INTERACTIVE_SELECTOR) && el.matches(':focus-visible'))) announce(el);
  };

  let hoverTimer = 0;
  let hoverEl = null;
  const onOver = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const t = e.target;
    if (t === hoverEl) return;
    hoverEl = t;
    clearTimeout(hoverTimer);
    // Biroz to'xtab turganda o'qiladi — tasodifiy o'tishlarda ovoz bo'lmaydi
    hoverTimer = setTimeout(() => {
      const el = t.closest?.(INTERACTIVE_SELECTOR) || contentBlockAt(t);
      if (el && el !== getSpeechState().element) handleTarget(t, 'hover');
    }, 750);
  };
  const onLeave = () => {
    clearTimeout(hoverTimer);
    hoverEl = null;
  };

  document.addEventListener('click', onClick, true);
  document.addEventListener('focusin', onFocus, true);
  if (hover) {
    document.addEventListener('pointerover', onOver, true);
    document.documentElement.addEventListener('pointerleave', onLeave);
  }
  return () => {
    clearTimeout(hoverTimer);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('focusin', onFocus, true);
    document.removeEventListener('pointerover', onOver, true);
    document.documentElement.removeEventListener('pointerleave', onLeave);
  };
}

// ---------- Klaviatura yordamchisi ----------
const HEADINGS = 'h1, h2, h3, h4, h5, h6, [role=heading]';
const LANDMARKS = 'header, nav, main, aside, footer, section[aria-label], section[aria-labelledby], section:has(> .container > h2), [role=region], form';

const visible = (el) => (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0);

function jump(selector, back) {
  const root = contentRoot();
  if (!root) return;
  const items = [...root.querySelectorAll(selector)].filter((el) => visible(el) && !el.closest('[aria-hidden="true"]'));
  if (!items.length) return;
  const from = document.activeElement;
  const pos = (el) => (from && from !== document.body ? from.compareDocumentPosition(el) : Node.DOCUMENT_POSITION_FOLLOWING);
  const next = back
    ? items.reverse().find((el) => pos(el) & Node.DOCUMENT_POSITION_PRECEDING)
    : items.find((el) => pos(el) & Node.DOCUMENT_POSITION_FOLLOWING);
  const target = next || (back ? items[0] : items[0]);
  if (!target.hasAttribute('tabindex') && !target.matches(INTERACTIVE_SELECTOR)) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'center', behavior: document.documentElement.classList.contains('a11y-no-motion') ? 'auto' : 'smooth' });
}

export function attachKeyboardNav() {
  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const t = e.target;
    if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || inUI(t)) return;
    const k = e.key.toLowerCase();
    if (k === 'h') jump(HEADINGS, e.shiftKey);
    else if (k === 'l') jump(LANDMARKS, e.shiftKey);
    else if (k === 'r' && !e.shiftKey) {
      const el = document.activeElement;
      if (!el || el === document.body) return;
      if (el.matches(INTERACTIVE_SELECTOR)) announce(el);
      else readElement(el, 'keyboard');
    } else if (k === 'escape') {
      stopSpeech();
      return;
    } else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
