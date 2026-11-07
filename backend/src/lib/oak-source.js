// Eski oak.uz saytidan o'qish. FAQAT scripts/ dagi ko'chirish skriptlari ishlatadi:
// ishlab turgan sayt tashqi manbaga murojaat qilmaydi. Yangi sayt shu domenga o'tgach kerak emas.
import fs from 'node:fs/promises';
import { parseDetail } from './elonlar.js';
import { fixUrl, parseMaterial } from './oak-page.js';
import { localizeOakFiles, oakFilePath, OAK_MAX_SIZE, registerOakFile, resolveOakFile } from './oak-files.js';
import path from 'node:path';

// Eski sayt boshqa manzilga ko'chirilsa: OAK_SOURCE_URL=https://old.oak.uz
export const SOURCE = (process.env.OAK_SOURCE_URL || 'https://oak.uz').replace(/\/+$/, '');
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; oak-site)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(load, tries = 4) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await load();
    } catch (e) {
      if (attempt >= tries) throw e;
      await sleep(2000 * 2 ** attempt);
    }
  }
}

/** HTML olish. Sahifa yo'q bo'lsa — null, vaqtinchalik xatoda qayta uriniladi */
export const fetchHtml = (pathAndQuery) => withRetry(async () => {
  const res = await fetch(`${SOURCE}${pathAndQuery}`, { signal: AbortSignal.timeout(45000), cache: 'no-store', headers: HEADERS });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${pathAndQuery}: ${res.status}`);
  return res.text();
});

/** Sayt o'zidan o'zi ko'chirmasin: domen yangi saytga o'tgach skript xato bilan to'xtaydi */
export async function assertOldSite() {
  const html = await fetchHtml('/page/8');
  if (!html?.includes('post--item')) {
    throw new Error(`${SOURCE} eski sayt emas (yoki javob bermayapti). Eski sayt manzilini OAK_SOURCE_URL bilan bering.`);
  }
}

/** E'lon matnidagi havola va rasmlar: tuzilgan maydonlarga kirmaydi, lekin yo'qolmasligi kerak */
function attachmentsOf(html) {
  const start = html.indexOf('id="print"');
  const end = html.indexOf('function printDiv', start);
  if (start < 0 || end < 0) return [];
  const body = html.slice(start, end);
  const out = [];
  for (const m of body.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const url = fixUrl(m[1]);
    if (url) out.push({ kind: 'link', url, label: m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || url });
  }
  for (const m of body.matchAll(/<img\b[^>]*src="([^"]+)"/gi)) {
    const url = fixUrl(m[1]);
    if (url) out.push({ kind: 'image', url, label: '' });
  }
  return localizeOakFiles(out);
}

/** /pages/{id} → { kind: 'elon', item, attachments } | { kind: 'material', item } | { kind: 'missing' } */
export async function fetchOakPage(id) {
  const html = await fetchHtml(`/pages/${id}`);
  if (html === null) return { kind: 'missing' };
  const elon = parseDetail(html, String(id));
  if (elon) return { kind: 'elon', item: elon, attachments: attachmentsOf(html) };
  const material = parseMaterial(html, String(id));
  return material ? { kind: 'material', item: localizeOakFiles(material) } : { kind: 'missing' };
}

/** Faylni diskka ko'chiradi. true — saqlandi, false — manbada yo'q yoki juda katta */
export async function downloadOakFile(rel, type) {
  const file = oakFilePath(rel);
  return withRetry(async () => {
    const url = `${SOURCE}/${rel.split('/').map(encodeURIComponent).join('/')}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(600000), headers: HEADERS });
    if (res.status === 404) return false;
    if (!res.ok) throw new Error(`${res.status}`);
    // Eski sayt yo'q fayl o'rniga HTML sahifa qaytarishi mumkin
    if ((res.headers.get('content-type') ?? '').includes('text/html')) return false;
    if (Number(res.headers.get('content-length')) > OAK_MAX_SIZE) return false;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > OAK_MAX_SIZE) return false;
    await fs.mkdir(path.dirname(file), { recursive: true });
    // Avval vaqtinchalik faylga: yarim yozilgan fayl hech qachon berilmaydi
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, bytes);
    await fs.rename(tmp, file);
    registerOakFile(rel, bytes.length, type);
    return true;
  });
}

export { resolveOakFile };
