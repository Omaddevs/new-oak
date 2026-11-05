import { NextResponse } from 'next/server';
import { contentVersion } from '@/lib/db';
import { buildSite } from '@/lib/content';
import { route } from '@/lib/http';

/** Saytning butun kontenti. ETag: kontent o'zgarmagan bo'lsa 304 qaytadi */
export const GET = route(async (req) => {
  const etag = `"site-${contentVersion()}"`;
  const headers = { ETag: etag, 'Cache-Control': 'no-cache' };
  if (req.headers.get('if-none-match') === etag) return new NextResponse(null, { status: 304, headers });
  return NextResponse.json(buildSite(), { headers });
});
