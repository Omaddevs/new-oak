import fs from 'node:fs/promises';
import path from 'node:path';

// Admin panelda saytning mavjud rasmlarini (/news/oak-1.jpg va h.k.) ko'rsatish uchun: faqat rasmlar, faqat o'qish.
const ROOT = path.resolve(/* turbopackIgnore: true */ process.env.SITE_PUBLIC_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), '../public'));
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };

export async function GET(_req, { params }) {
  const parts = (await params).path;
  const file = path.resolve(ROOT, ...parts);
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type || !file.startsWith(ROOT + path.sep)) return new Response('Not found', { status: 404 });
  try {
    return new Response(await fs.readFile(file), { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
