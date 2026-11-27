// Ariza hujjatini yuklab olish: deshifrlanadi. Brauzerda ochilmaydi (attachment + sandbox CSP)
import { readExpertFile } from '@/lib/experts';
import { adminRoute, fail } from '@/lib/http';

export const GET = adminRoute('experts', async ({ req, params }) => {
  const file = readExpertFile(Number(params.id), Number(params.fileId));
  if (!file) fail(404, 'Fayl topilmadi');
  // Profil fotosi panelda <img> bilan ko'rsatiladi: faqat JPEG/PNG (turi fayl baytlaridan aniqlangan)
  if (new URL(req.url).searchParams.has('inline') && ['image/jpeg', 'image/png'].includes(file.mime)) {
    return new Response(file.buf, {
      headers: {
        'Content-Type': file.mime,
        'Content-Length': String(file.buf.length),
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store, private',
      },
    });
  }
  const ascii = file.name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  return new Response(file.buf, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(file.buf.length),
      'Content-Disposition': `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store, private',
    },
  });
});
