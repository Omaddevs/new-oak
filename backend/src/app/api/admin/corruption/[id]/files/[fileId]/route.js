// Dalil faylini yuklab olish: deshifrlanadi, SHA-256 tekshiriladi, har bir yuklab olish jurnalga yoziladi.
// Brauzerda ochilmaydi (attachment + sandbox CSP): fayl ichidagi skript panel sessiyasiga yeta olmasin.
import { readEvidence } from '@/lib/corruption';
import { corruptionRoute } from '@/lib/corruption-http';
import { fail } from '@/lib/http';

export const GET = corruptionRoute(async ({ user, params }) => {
  const file = readEvidence(params.id, params.fileId, user);
  if (!file) fail(404, 'Fayl topilmadi');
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
