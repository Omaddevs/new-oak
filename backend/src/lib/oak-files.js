// oak.uz dagi fayllarning (PDF, rasm, hujjat) saytdagi nusxasi: birinchi so'rovda oak.uz dan olinib
// diskka yoziladi, keyin diskdan beriladi. Shunda oak.uz ishlamasa ham fayllar ochiladi.
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { STORAGE_DIR } from './db.js';

const OAK = 'https://oak.uz';
const DIR = path.join(STORAGE_DIR, 'oak-files');
const ROOTS = new Set(['userfiles', 'images']);
const MAX_SIZE = 200 * 1024 * 1024;
const TIMEOUT = 120000;

// Faqat shu turlar: HTML va SVG bu yerdan berilmaydi (sayt nomidan skript ishlamasligi uchun)
const TYPES = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.zip': 'application/zip',
  '.rar': 'application/vnd.rar',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
};

const OAK_FILE = /https?:\/\/(?:www\.)?oak\.uz\/+(userfiles|images)\//g;

/** Ma'lumot ichidagi oak.uz fayl manzillari → /oak-fayl/... (JSON'ga aylanadigan har qanday obyekt uchun) */
export const localizeOakFiles = (data) => JSON.parse(JSON.stringify(data).replace(OAK_FILE, '/oak-fayl/$1/'));

/** Yo'l bo'laklarini tekshirish: ['userfiles', 'files', 'a b.pdf'] → { rel, type } yoki null */
export function resolveOakFile(parts) {
  if (!Array.isArray(parts) || parts.length < 2 || !ROOTS.has(parts[0])) return null;
  if (parts.some((p) => !p || p === '.' || p === '..' || /[/\\\0]/.test(p))) return null;
  const type = TYPES[path.extname(parts.at(-1)).toLowerCase()];
  return type ? { rel: parts.join('/'), type } : null;
}

const fileOf = (rel) => path.join(DIR, createHash('sha256').update(rel).digest('hex') + path.extname(rel).toLowerCase());

const pending = new Map();

async function download(rel, file) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const url = `${OAK}/${rel.split('/').map(encodeURIComponent).join('/')}`;
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; oak-site)' } });
    if (res.status === 404) return false;
    if (!res.ok) throw new Error(`oak.uz ${res.status}`);
    // oak.uz yo'q fayl o'rniga HTML sahifa qaytarishi mumkin
    if ((res.headers.get('content-type') ?? '').includes('text/html')) return false;
    if (Number(res.headers.get('content-length')) > MAX_SIZE) return false;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > MAX_SIZE) return false;
    await fs.mkdir(DIR, { recursive: true });
    // Avval vaqtinchalik faylga: yarim yozilgan fayl hech qachon berilmaydi
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, bytes);
    await fs.rename(tmp, file);
    return true;
  } finally {
    clearTimeout(timer);
  }
}

/** Faylni diskda tayyorlaydi. Natija: fayl yo'li; oak.uz da yo'q bo'lsa — null. Tarmoq xatosida throw */
export async function ensureOakFile(rel) {
  const file = fileOf(rel);
  try {
    await fs.access(file);
    return file;
  } catch { /* hali yuklanmagan */ }
  if (!pending.has(rel)) {
    pending.set(rel, download(rel, file).finally(() => pending.delete(rel)));
  }
  return (await pending.get(rel)) ? file : null;
}
