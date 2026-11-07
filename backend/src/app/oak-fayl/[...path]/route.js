import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import { Readable } from 'node:stream';
import { oakFilePath, resolveOakFile } from '@/lib/oak-files';

const decodePart = (p) => {
  try { return decodeURIComponent(p); } catch { return p; }
};

/** GET /oak-fayl/userfiles/files/a.pdf — eski saytdan ko'chirilgan fayl. Faqat diskdan beriladi */
export async function GET(req, { params }) {
  const parts = (await params).path.map(decodePart);
  const found = resolveOakFile(parts);
  if (!found) return new Response('Not found', { status: 404 });
  const file = oakFilePath(found.rel);
  let size;
  try {
    ({ size } = await fs.stat(file));
  } catch {
    return new Response('Not found', { status: 404 });
  }
  const name = encodeURIComponent(parts.at(-1));
  return new Response(Readable.toWeb(createReadStream(file)), {
    headers: {
      'Content-Type': found.type,
      'Content-Length': String(size),
      'Content-Disposition': `inline; filename*=UTF-8''${name}`,
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
