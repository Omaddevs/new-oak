// Korrupsiya portali sozlamalari: admin panel (Kontent → Korrupsiya sahifasi) → settings.corruption_page.
// remote.js sayt ochilishida to'ldiradi; baza bo'sh bo'lsa standart qiymatlar qoladi.
import { OPTIONS_DEFAULT } from '../../backend/src/lib/corruption-page-defaults.js';
import { setTextOverrides } from '../i18n';

export const CORRUPTION_OPTIONS = { ...OPTIONS_DEFAULT };

/** Bazadagi xom qiymat (tarjima/transliteratsiyadan oldin): { texts, options } */
export function applyCorruptionPage(raw) {
  Object.assign(CORRUPTION_OPTIONS, OPTIONS_DEFAULT, raw?.options && typeof raw.options === 'object' ? raw.options : {});
  setTextOverrides(raw?.texts);
}
