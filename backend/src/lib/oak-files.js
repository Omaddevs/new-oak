// Eski saytdan ko'chirilgan fayllar (PDF, rasm, hujjat). Sayt ularni faqat diskdan beradi;
// diskka `npm run mirror` yozadi (lib/oak-source.js), o'chirish — admin paneldan.
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getDb, STORAGE_DIR } from './db.js';
import { markDeleted } from './archive.js';

const DIR = path.join(STORAGE_DIR, 'oak-files');
const ROOTS = new Set(['userfiles', 'images']);
export const OAK_MAX_SIZE = 200 * 1024 * 1024;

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

export const oakFilePath = (rel) => path.join(DIR, createHash('sha256').update(rel).digest('hex') + path.extname(rel).toLowerCase());

export const hasOakFile = (rel) => fs.access(oakFilePath(rel)).then(() => true, () => false);

export function registerOakFile(rel, size, type) {
  getDb().prepare(`INSERT INTO oak_files (rel, size, type) VALUES (?, ?, ?)
    ON CONFLICT(rel) DO UPDATE SET size = excluded.size, type = excluded.type`).run(rel, size, type);
}

/** Admin o'chirgan fayl: diskdan o'chadi va qayta ko'chirilmaydi */
export async function deleteOakFile(rel) {
  markDeleted('oak_file', rel);
  getDb().prepare('DELETE FROM oak_files WHERE rel = ?').run(rel);
  await fs.rm(oakFilePath(rel), { force: true });
}
