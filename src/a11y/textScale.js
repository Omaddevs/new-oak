// Shrift o'lchamini kattalashtirish.
// Sayt CSS'i px'da yozilgani uchun html font-size'ni o'zgartirish yetarli emas: har bir element
// uchun asl (hisoblangan) o'lcham eslab qolinadi va inline style orqali `asl × koeffitsient` beriladi.
// Yangi qo'shilgan elementlar (route almashishi, lazy kontent) MutationObserver orqali ushlanadi.

const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'BR', 'IMG', 'VIDEO', 'IFRAME', 'svg', 'path', 'TEMPLATE']);
const orig = new WeakMap(); // element -> { fs, lh } (px)

let scale = 1;
let rootEl = null;
let observer = null;
let resizeTimer = 0;

const px = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};

function elementsOf(node) {
  if (node.nodeType !== 1 || SKIP.has(node.tagName) || node.closest('svg')) return [];
  const all = [node];
  for (const el of node.querySelectorAll('*')) {
    if (!SKIP.has(el.tagName) && !(el instanceof SVGElement)) all.push(el);
  }
  return all;
}

/** Faqat o'qish bosqichi (layout thrashing bo'lmasligi uchun yozish alohida) */
function measure(els, fresh) {
  for (const el of els) {
    if (orig.has(el)) continue;
    const cs = getComputedStyle(el);
    let fs = px(cs.fontSize);
    let lh = cs.lineHeight === 'normal' ? null : px(cs.lineHeight);
    // Keyinroq qo'shilgan element ota-onadan meros olgan bo'lsa, u allaqachon kattalashgan —
    // asl qiymatni ota-onaning asl qiymatidan olamiz
    if (fresh && scale !== 1) {
      const p = el.parentElement && orig.get(el.parentElement);
      const pfs = el.parentElement && px(getComputedStyle(el.parentElement).fontSize);
      if (p && pfs === fs) {
        fs = p.fs;
        if (lh != null) lh = lh / scale;
      }
    }
    if (fs != null) orig.set(el, { fs, lh });
  }
}

function write(els) {
  for (const el of els) {
    const o = orig.get(el);
    if (!o) continue;
    if (scale === 1) {
      el.style.removeProperty('font-size');
      el.style.removeProperty('line-height');
    } else {
      el.style.setProperty('font-size', `${(o.fs * scale).toFixed(2)}px`);
      if (o.lh != null) el.style.setProperty('line-height', `${(o.lh * scale).toFixed(2)}px`);
    }
  }
}

function clearAll() {
  if (!rootEl) return;
  const els = elementsOf(rootEl);
  const prev = scale;
  scale = 1;
  write(els);
  scale = prev;
  for (const el of els) orig.delete(el);
}

function applyAll() {
  const els = elementsOf(rootEl);
  measure(els, false);
  write(els);
}

const onMutate = (records) => {
  const added = [];
  for (const r of records) for (const n of r.addedNodes) added.push(...elementsOf(n));
  if (!added.length) return;
  measure(added, true);
  write(added);
};

// Media query'lar boshqa px qiymat berishi mumkin — o'lcham o'zgarganda qaytadan o'lchaymiz
const onResize = () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (scale === 1) return;
    clearAll();
    applyAll();
  }, 250);
};

export function setTextScale(next, root = document.getElementById('root')) {
  if (!root) return;
  if (next === scale && rootEl === root) return;
  if (scale !== 1) clearAll(); // asl qiymatlarni toza holatdan o'lchash uchun
  scale = next;
  rootEl = root;
  document.documentElement.toggleAttribute('data-a11y-scaled', scale > 1);
  document.documentElement.toggleAttribute('data-a11y-scaled-lg', scale >= 1.25);

  if (scale === 1) {
    observer?.disconnect();
    observer = null;
    window.removeEventListener('resize', onResize);
    return;
  }
  applyAll();
  if (!observer) {
    observer = new MutationObserver(onMutate);
    observer.observe(rootEl, { childList: true, subtree: true });
    window.addEventListener('resize', onResize, { passive: true });
  }
}
