import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { audit } from '@/lib/audit';
import { UPLOADS_DIR, getDb } from '@/lib/db';
import { adminRoute, fail, likeTerm, pageParams } from '@/lib/http';
import { MAX_UPLOAD, detectType, publicUrl } from '@/lib/uploads';

const withUrl = (f) => ({ ...f, url: publicUrl(f.stored) });

export const GET = adminRoute('files', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 24);
  const where = [];
  const args = [];
  if (['image', 'document', 'video', 'audio'].includes(sp.get('kind'))) { where.push('kind = ?'); args.push(sp.get('kind')); }
  if (sp.get('q')) { where.push("name LIKE ? ESCAPE '\\'"); args.push(likeTerm(sp.get('q'))); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const db = getDb();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM files ${clause}`).get(...args).c,
    page,
    size,
    items: db.prepare(`SELECT * FROM files ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, offset).map(withUrl),
  };
});

export const POST = adminRoute('files', async ({ req, user }) => {
  // Hajmsiz (chunked) so'rov formData() da cheksiz o'qilardi: brauzer hajmni doim bildiradi
  const declared = Number(req.headers.get('content-length') || 0);
  if (!declared) fail(411, 'So‘rov hajmi ko‘rsatilmagan');
  if (declared > MAX_UPLOAD + 1024 * 1024) fail(413, 'Fayl hajmi 50 MB dan oshmasligi kerak');

  const form = await req.formData();
  const file = form.get('file');
  if (!file || typeof file === 'string') fail(400, 'Fayl tanlanmagan');
  if (file.size > MAX_UPLOAD) fail(413, 'Fayl hajmi 50 MB dan oshmasligi kerak');
  if (!file.size) fail(400, 'Fayl bo‘sh');

  const buf = Buffer.from(await file.arrayBuffer());
  const type = detectType(buf, file.name);
  if (!type) fail(415, 'Bu fayl turi ruxsat etilmagan. Ruxsat: JPG, PNG, WEBP, GIF, PDF, Word, Excel, PowerPoint, MP4, MP3');

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const stored = `${randomBytes(12).toString('hex')}.${type.ext}`;
  await fs.writeFile(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, stored), buf, { flag: 'wx' });

  const name = path.basename(String(file.name)).slice(0, 200) || stored;
  const db = getDb();
  const { lastInsertRowid: id } = db.prepare('INSERT INTO files (name, stored, mime, size, kind, created_by) VALUES (?, ?, ?, ?, ?, ?)')
    .run(name, stored, type.mime, buf.length, type.kind, user.name);
  audit(user, 'create', 'file', id, name);
  return withUrl(db.prepare('SELECT * FROM files WHERE id = ?').get(id));
});
