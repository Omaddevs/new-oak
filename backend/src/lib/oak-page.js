// oak.uz/pages/{id} material sahifasi → tuzilgan bloklar. Saytga xom HTML berilmaydi:
// faqat matn, [havola](url), **qalin**, rasm, jadval, ro'yxat va ruxsat etilgan iframe o'tadi.
import { cached, decode, fetchHtml } from './elonlar.js';
import { localizeOakFiles } from './oak-files.js';
import { withSnapshot } from './oak-snapshots.js';

const OAK = 'https://oak.uz';

/** Manzilni tozalash: nisbiy → to'liq, oak.uz/pages/N → sayt ichidagi /material/N. Xavfli sxema → '' */
export function fixUrl(raw) {
  const u = decode(String(raw)).trim().replace(/^http:\/\/https:\/\//i, 'https://');
  if (!u) return '';
  let abs = u;
  if (u.startsWith('//')) abs = `https:${u}`;
  else if (u.startsWith('/')) abs = `${OAK}${u}`;
  else if (!/^(https?:|mailto:|tel:)/i.test(u)) return '';
  abs = abs.replace(/^http:\/\/(www\.)?oak\.uz/i, OAK).replace(/^https:\/\/www\.oak\.uz/i, OAK);
  abs = abs.replace(/^(https:\/\/oak\.uz)\/+/i, '$1/');
  const page = abs.match(/^https:\/\/oak\.uz\/pages\/(\d{1,7})\/?$/i);
  if (page) return `/material/${page[1]}`;
  // Markdown ichida buzilmasligi uchun bo'sh joy va qavslar kodlanadi
  return abs.replace(/\s/g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');
}

const clean = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/[\s ]+/g, ' ').replace(/\s+([,.:;!?»)])/g, '$1').replace(/([«(])\s+/g, '$1').trim();

function linkify(html) {
  return html.replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
    const label = clean(inner).replace(/[[\]]/g, '');
    const url = fixUrl(href);
    if (!label) return '';
    return url ? `[${label}](${url})` : label;
  });
}

function parseTable(tb) {
  const rows = [...tb.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) => [...r[1].matchAll(/<(t[dh])\b([^>]*)>([\s\S]*?)<\/t[dh]>/gi)].map((c) => {
    const text = linkify(c[3]).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').split('\n').map(clean).filter(Boolean).join('\n');
    const span = (name) => Math.min(50, Number(c[2].match(new RegExp(`${name}\\s*=\\s*"?(\\d+)`, 'i'))?.[1]) || 1);
    const cell = { text };
    if (span('colspan') > 1) cell.colspan = span('colspan');
    if (span('rowspan') > 1) cell.rowspan = span('rowspan');
    return { cell, strong: c[1].toLowerCase() === 'th' || /<(strong|b)\b/i.test(c[3]) || !text };
  })).filter((r) => r.length && r.some((c) => c.cell.text));
  if (!rows.length) return null;
  // Birinchi qatordagi barcha to'ldirilgan kataklar qalin bo'lsa — sarlavha
  const head = rows[0].every((c) => c.strong);
  return { type: 'table', head, rows: rows.map((r) => r.map((c) => c.cell)) };
}

const IMG = '\u0002'; // joy belgisi: \u0002{raqam}\u0002
const MARK = '\u0001';
const B_ON = '\u0005';
const B_OFF = '\u0006';

/** Material matni (id="print" ichidagi HTML) → bloklar */
export function parseBlocks(body) {
  const objects = [];
  const hold = (o) => { objects.push(o); return `${IMG}${objects.length - 1}${IMG}`; };

  let h = body.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  h = h.replace(/<table\b[\s\S]*?<\/table>/gi, (t) => { const o = parseTable(t); return o ? `\n${hold(o)}\n` : ''; });
  h = h.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, (t) => {
    const src = t.match(/src="([^"]+)"/i)?.[1];
    const url = src && fixUrl(src);
    if (!url || !/^https:\/\//i.test(url)) return '';
    const height = Number(t.match(/height="?(\d+)/i)?.[1]) || 600;
    return `\n${hold({ type: 'embed', src: url, height: Math.min(3000, Math.max(300, height)) })}\n`;
  });
  h = h.replace(/<img\b[^>]*>/gi, (t) => {
    const url = fixUrl(t.match(/src="([^"]+)"/i)?.[1] ?? '');
    if (!/^https:\/\//i.test(url)) return '';
    return hold({ type: 'image', src: url, alt: clean(t.match(/alt="([^"]*)"/i)?.[1] ?? '') });
  });
  h = linkify(h);
  h = h.replace(/<(strong|b)\b[^>]*>/gi, B_ON).replace(/<\/(strong|b)>/gi, B_OFF);
  h = h.replace(/<(p|div|h[1-6]|blockquote)\b([^>]*)>/gi, (_, tag, attrs) => {
    const align = attrs.match(/text-align:\s*(center|right)/i)?.[1]?.toLowerCase() ?? '';
    return `\n${MARK}${/^h\d/i.test(tag) ? 'h' : 'p'}:${align}${MARK}`;
  });
  h = h.replace(/<\/(p|div|h[1-6]|blockquote)>/gi, `\n${MARK}p:${MARK}\n`);
  h = h.replace(/<ul\b[^>]*>/gi, `\n${MARK}ul${MARK}\n`).replace(/<ol\b[^>]*>/gi, `\n${MARK}ol${MARK}\n`).replace(/<\/(ul|ol)>/gi, `\n${MARK}end${MARK}\n`);
  h = h.replace(/<li\b[^>]*>/gi, `\n${MARK}li${MARK}`).replace(/<\/li>/gi, '\n');
  h = h.replace(/<br\s*\/?>/gi, '\n');

  const blocks = [];
  let state = { kind: 'p', align: '' };
  let listType = null;
  let bold = false;

  const pushImage = (o) => {
    const last = blocks.at(-1);
    if (last?.type === 'images') last.items.push({ src: o.src, alt: o.alt });
    else blocks.push({ type: 'images', items: [{ src: o.src, alt: o.alt }] });
  };

  const pushText = (raw, isLi) => {
    // Qalin belgilar <br> orqali qatorlarga bo'linishi mumkin: har bir qator alohida yopiladi
    let out = '';
    let plainChars = 0;
    let boldChars = 0;
    for (const seg of raw.split(new RegExp(`(${B_ON}|${B_OFF})`))) {
      if (seg === B_ON) bold = true;
      else if (seg === B_OFF) bold = false;
      else {
        const t = clean(seg);
        if (!t) { if (/\s/.test(seg) && out) out += ' '; continue; }
        const lead = /^[\s ]/.test(decode(seg)) && out && !out.endsWith(' ') ? ' ' : '';
        const trail = /[\s ]$/.test(decode(seg)) ? ' ' : '';
        if (bold) { out += `${lead}**${t.replace(/\*/g, '')}**${trail}`; boldChars += t.length; } else { out += `${lead}${t}${trail}`; plainChars += t.length; }
      }
    }
    const text = out.trim().replace(/\*\*\s*\*\*/g, ' ');
    if (!text) return;
    if (isLi) {
      const last = blocks.at(-1);
      if (last?.type === 'list') last.items.push(text);
      else blocks.push({ type: 'list', ordered: listType === 'ol', items: [text] });
      return;
    }
    // To'liq qalin qisqa qator — bo'lim sarlavhasi
    if (state.kind === 'h' || (!plainChars && boldChars > 0 && boldChars < 220)) {
      blocks.push({ type: 'heading', text: text.replace(/\*\*/g, ''), ...(state.align ? { align: state.align } : {}) });
      return;
    }
    blocks.push({ type: 'p', text, ...(state.align ? { align: state.align } : {}) });
  };

  let inLi = false;
  for (const line of h.split('\n')) {
    let rest = line;
    let m;
    while ((m = rest.match(new RegExp(`^\\s*${MARK}([^${MARK}]*)${MARK}`)))) {
      const code = m[1];
      if (code === 'ul' || code === 'ol') listType = code;
      else if (code === 'end') { listType = null; inLi = false; } else if (code === 'li') inLi = true;
      else { const [kind, align] = code.split(':'); state = { kind, align: align ?? '' }; }
      rest = rest.slice(m[0].length);
    }
    rest = rest.replaceAll(new RegExp(`${MARK}[^${MARK}]*${MARK}`, 'g'), ' ');
    for (const part of rest.split(new RegExp(`${IMG}(\\d+)${IMG}`))
      .map((v, i) => (i % 2 ? objects[Number(v)] : v))) {
      if (typeof part !== 'string') {
        if (part.type === 'image') pushImage(part);
        else blocks.push(part);
      } else if (clean(part.replaceAll(B_ON, '').replaceAll(B_OFF, ''))) pushText(part, inLi);
      else if (part.includes(B_ON) || part.includes(B_OFF)) pushText(part, inLi);
    }
    if (inLi && !listType) inLi = false;
    if (inLi) inLi = false;
  }
  return blocks;
}

const lower = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Butun sahifa → material. Material bo'lmasa (yoki asosiy qismi topilmasa) — null */
export function parseMaterial(html, id) {
  const crumb = html.match(/<ul class="breadcrumb">([\s\S]*?)<\/ul>/)?.[1] ?? '';
  const start = html.indexOf('id="print"');
  const end = html.indexOf('function printDiv', start);
  if (start < 0 || end < 0) return null;
  const active = clean(crumb.match(/<li class="active">([\s\S]*?)<\/li>/)?.[1] ?? '');
  const [, title, date] = active.match(/^(.*?)\s*\((\d{2}\.\d{2}\.\d{4})\)$/) ?? [null, active, ''];
  // oak.uz yo'q sahifaga ham 200 bilan "404 Oops!" sahifasini qaytaradi: sarlavhasiz bo'lsa — material emas
  if (!title) return null;
  const list = crumb.match(/\/page\/(\d+)"/)?.[1];

  const blocks = parseBlocks(html.slice(html.indexOf('>', start) + 1, end));
  // Matn ko'pincha sarlavhani takrorlaydi: birinchi blok bir xil bo'lsa — olib tashlanadi
  const first = blocks[0];
  if (first && (first.type === 'heading' || first.type === 'p') && lower(first.text.replace(/\*\*/g, '')) === lower(title)) blocks.shift();

  return { id, list: list ? Number(list) : null, title, date, href: `${OAK}/pages/${id}`, blocks };
}

export const loadMaterial = (id) => cached(`material:${id}`, () => withSnapshot(`material:${id}`, async () => {
  const html = await fetchHtml(`/pages/${id}`);
  const item = html === null ? null : parseMaterial(html, id);
  return item && localizeOakFiles(item);
}));
