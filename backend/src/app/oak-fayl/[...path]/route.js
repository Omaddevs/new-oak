import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import { Readable } from 'node:stream';
import { ensureOakFile, resolveOakFile } from '@/lib/oak-files';

const decodePart = (p) => {
  try { return decodeURIComponent(p); } catch { return p; }
};

/** GET /oak-fayl/userfiles/files/a.pdf — oak.uz faylining saytdagi nusxasi */
export async function GET(_req, { params }) {
  const parts = (await params).path.map(decodePart);
  const found = resolveOakFile(parts);
  if (!found) return new Response('Not found', { status: 404 });
  let file;
  try {
    file = await ensureOakFile(found.rel);
  } catch {
    // Nusxani saqlab bo'lmadi (disk to'lgan, tarmoq xatosi): asl fayl oak.uz dan ochilsin
    const original = `https://oak.uz/${found.rel.split('/').map(encodeURIComponent).join('/')}`;
    return new Response(null, { status: 302, headers: { Location: original, 'Cache-Control': 'no-store' } });
  }
  if (!file) return new Response('Not found', { status: 404 });
  const { size } = await fs.stat(file);
  const name = encodeURIComponent(parts.at(-1));
  return new Response(Readable.toWeb(createReadStream(file)), {
    headers: {
      'Content-Type': found.type,
      'Content-Length': String(size),
      'Content-Disposition': `inline; filename*=UTF-8''${name}`,
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
