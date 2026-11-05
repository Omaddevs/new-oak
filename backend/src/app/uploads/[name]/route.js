import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { UPLOADS_DIR, getDb } from '@/lib/db';
import { STORED_NAME } from '@/lib/uploads';

const notFound = () => new Response('Not found', { status: 404 });

/** Yuklangan fayllar. Range qo'llab-quvvatlanadi — video va audioni o'rtasidan ochish uchun */
export async function GET(req, { params }) {
  const { name } = await params;
  if (!STORED_NAME.test(name)) return notFound();
  const row = getDb().prepare('SELECT name, mime, kind FROM files WHERE stored = ?').get(name);
  const file = path.join(UPLOADS_DIR, name);
  if (!row || !fs.existsSync(file)) return notFound();

  const { size } = fs.statSync(file);
  const inline = row.kind !== 'document' || row.mime === 'application/pdf';
  const headers = {
    'Content-Type': row.mime,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Accept-Ranges': 'bytes',
    'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(row.name)}`,
  };

  const m = req.headers.get('range')?.match(/^bytes=(\d*)-(\d*)$/);
  if (m && (m[1] || m[2])) {
    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }
    return new Response(Readable.toWeb(fs.createReadStream(file, { start, end })), {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(Readable.toWeb(fs.createReadStream(file)), { headers: { ...headers, 'Content-Length': String(size) } });
}
