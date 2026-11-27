// Bazaning izchil nusxasi: `npm run backup`. Sayt ishlab turganda ham xavfsiz.
// Oxirgi BACKUP_KEEP (standart 14) ta nusxa saqlanadi. Fayllar (oak-files, uploads, corruption va experts — shifrlangan dalillar va ariza hujjatlari) bu nusxaga kirmaydi:
// ularni serverdan tashqariga alohida ko'chiring. Batafsil: README.md, "Zaxira".
import './load-env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, STORAGE_DIR } from '../src/lib/db.js';

const DIR = process.env.BACKUP_DIR || path.join(STORAGE_DIR, 'backups');
const KEEP = Number(process.env.BACKUP_KEEP) || 14;

fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
const file = path.join(DIR, `oak-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.db`);
await getDb().backup(file);
fs.chmodSync(file, 0o600);

const saved = fs.readdirSync(DIR).filter((f) => /^oak-.*\.db$/.test(f)).sort();
for (const old of saved.slice(0, Math.max(0, saved.length - KEEP))) fs.rmSync(path.join(DIR, old));
console.log(`Nusxa: ${file} (${(fs.statSync(file).size / 1048576).toFixed(1)} MB). Saqlangan: ${Math.min(saved.length, KEEP)} ta`);
process.exit(0);
