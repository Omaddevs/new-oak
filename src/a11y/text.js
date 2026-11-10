// Matn bilan ishlash: til aniqlash, elementning "accessible name"i, interaktiv elementlar tavsifi
// va sahifani o'qish uchun matnni bloklarga ajratish.

import { T } from './strings';

const UZ_WORDS = /\b(va|bilan|uchun|ham|yoki|bu|ushbu|bo['‘’ʻ]yicha|böyiça|uçun|uşbu|hamda|qilish|qiliş|etish|etiş|oliy|ilmiy|sahifa|haqida)\b/gi;
const EN_WORDS = /\b(the|and|of|to|is|in|for|with|that|this|are|on|by|from)\b/gi;

/** Matn tilini aniqlash: uz | uz-cyrl | ru | en */
export function detectLang(text, el) {
  // Kontentning o'zida lang belgilangan bo'lsa (html'dan tashqari) — o'shani olamiz
  const tagged = el?.closest?.('[lang]');
  if (tagged && tagged !== document.documentElement) {
    const l = tagged.getAttribute('lang').toLowerCase();
    if (l.startsWith('ru')) return 'ru';
    if (l.startsWith('en')) return 'en';
    if (l.startsWith('uz')) return /cyrl/.test(l) ? 'uz-cyrl' : 'uz';
  }
  const cyr = (text.match(/[Ѐ-ӿ]/g) || []).length;
  const lat = (text.match(/[a-z]/gi) || []).length;
  if (cyr > lat) return /[ўқғҳЎҚҒҲ]/.test(text) ? 'uz-cyrl' : 'ru';
  if (/[oOgG][‘’ʻ']|[ğĞöÖşŞçÇ]/.test(text)) return 'uz';
  const uz = (text.match(UZ_WORDS) || []).length;
  const en = (text.match(EN_WORDS) || []).length;
  if (en > uz && en >= 2) return 'en';
  // Aniq belgi yo'q — sayt tili (uz | uz-Cyrl | ru | en)
  const page = (document.documentElement.lang || 'uz').toLowerCase();
  if (page.startsWith('ru')) return 'ru';
  if (page.startsWith('en')) return en > 0 ? 'en' : 'uz';
  return page.includes('cyrl') && cyr > 0 ? 'uz-cyrl' : 'uz';
}

const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

const textOf = (el) => clean(el.innerText ?? el.textContent);

/** Elementning ekran o'quvchi uchun nomi (soddalashtirilgan accname algoritmi) */
export function accName(el) {
  const ids = el.getAttribute('aria-labelledby');
  if (ids) {
    const s = clean(ids.split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' '));
    if (s) return s;
  }
  const aria = clean(el.getAttribute('aria-label'));
  if (aria) return aria;
  if (el.tagName === 'IMG') return clean(el.getAttribute('alt'));
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
    const byFor = el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    const label = byFor || el.closest('label');
    if (label) {
      const s = clean([...label.childNodes].filter((n) => n !== el && !n.contains?.(el)).map((n) => n.textContent).join(' '));
      if (s) return s;
    }
    return clean(el.getAttribute('placeholder') || el.getAttribute('title') || el.getAttribute('name'));
  }
  const txt = textOf(el);
  if (txt) return txt;
  const img = el.querySelector('img[alt]:not([alt=""])');
  if (img) return clean(img.alt);
  return clean(el.getAttribute('title'));
}

export const FIELD_SELECTOR = 'input:not([type=hidden]), select, textarea, [contenteditable="true"]';
export const INTERACTIVE_SELECTOR =
  'a[href], button, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=switch], [role=checkbox], [role=option], ' + FIELD_SELECTOR;

/** Interaktiv element: nomi + turi + nima qilishi */
export function describe(el) {
  const name = accName(el);
  const parts = [];
  const role = el.getAttribute('role');
  const tag = el.tagName;

  if (tag === 'A' || role === 'link') {
    parts.push(T.say.link, name);
    const href = el.getAttribute('href') || '';
    if (el.target === '_blank') parts.push(T.say.newWindow);
    else if (href.startsWith('mailto:')) parts.push(T.say.mail);
    else if (href.startsWith('tel:')) parts.push(T.say.call);
    else if (href.startsWith('#') || href.includes('/#')) parts.push(T.say.section);
    else parts.push(T.say.goTo);
  } else if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    const type = tag === 'INPUT' ? (el.type || 'text') : tag.toLowerCase();
    parts.push(name, T.say.fields[type] || T.say.fields.text);
    if (type === 'checkbox' || type === 'radio') parts.push(el.checked ? T.say.checked : T.say.unchecked);
    if (tag === 'SELECT' && el.selectedOptions?.[0]) parts.push(T.say.selected, el.selectedOptions[0].text);
    if (el.required || el.getAttribute('aria-required') === 'true') parts.push(T.say.required);
    const ph = el.getAttribute('placeholder');
    if (ph && ph !== name) parts.push(T.say.hint, ph);
    const desc = el.getAttribute('aria-describedby');
    if (desc) desc.split(/\s+/).forEach((id) => parts.push(clean(document.getElementById(id)?.textContent)));
    if (el.value && !/password|checkbox|radio|select/.test(type)) parts.push(T.say.value, el.value);
  } else {
    parts.push(name, role === 'tab' ? T.say.tab : T.say.button);
    const exp = el.getAttribute('aria-expanded');
    if (exp) parts.push(exp === 'true' ? T.say.collapses : T.say.expands);
    const pressed = el.getAttribute('aria-pressed') ?? el.getAttribute('aria-checked');
    if (pressed === 'true') parts.push(T.say.on);
    else if (pressed === 'false') parts.push(T.say.off);
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') parts.push(T.say.disabled);
  }
  return parts.filter(Boolean).join(', ');
}

// ---------- Matnni bloklarga ajratish ----------
const isHidden = (el) =>
  !!el.closest('[aria-hidden="true"], [hidden], [data-a11y-ui], script, style, noscript, template') ||
  (el.checkVisibility ? !el.checkVisibility({ visibilityProperty: true }) : !el.getClientRects().length);

function blockOf(el, root, cache) {
  let cur = el;
  while (cur && cur !== root) {
    let d = cache.get(cur);
    if (d === undefined) {
      d = getComputedStyle(cur).display;
      cache.set(cur, d);
    }
    if (!d.startsWith('inline') && d !== 'contents') return cur;
    cur = cur.parentElement;
  }
  return root;
}

/**
 * Element ichidagi ko'rinadigan matnni blok-elementlar bo'yicha segmentlarga ajratadi.
 * Har bir segment matn tugunlari xaritasini saqlaydi — o'qilayotgan so'zni belgilash uchun.
 */
export function collectSegments(root) {
  const segs = [];
  const cache = new Map();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.data.trim() && !isHidden(n.parentElement) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  let seg = null;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const block = blockOf(n.parentElement, root, cache);
    if (!seg || seg.el !== block) {
      seg = { el: block, text: '', map: [] };
      segs.push(seg);
    } else if (!/\s$/.test(seg.text) && !/^\s/.test(n.data)) {
      seg.text += ' ';
    }
    const start = seg.text.length;
    seg.text += n.data;
    seg.map.push({ node: n, start, end: seg.text.length });
  }
  // Rasm bo'lsa — alt matni
  if (!segs.length && root.tagName === 'IMG' && root.alt) segs.push({ el: root, text: `${T.say.image}. ${root.alt}` });
  return segs;
}
