// GET /api/experts/orcid?id=0000-0002-1825-0097 — ORCID profilini tekshirish (texnik topshiriq: identifikatorlarni tekshirish).
// ORCID ochiq API (pub.orcid.org) dan profil egasining ismi va ishlar soni olinadi. Natija 1 soat xotirada saqlanadi.
import { NextResponse } from 'next/server';
import { isOrcid, orcidId } from '@/lib/expert-meta';
import { clientKey, fail, limited, route } from '@/lib/http';

const cache = (globalThis.__oakOrcid ??= new Map());
const TTL = 60 * 60 * 1000;

async function lookup(id) {
  const hit = cache.get(id);
  if (hit && hit.at > Date.now() - TTL) return hit.value;
  const res = await fetch(`https://pub.orcid.org/v3.0/${id}/record`, {
    headers: { Accept: 'application/json', 'User-Agent': 'oak-expert-registry/1.0' },
    signal: AbortSignal.timeout(7000),
    cache: 'no-store',
  });
  let value;
  if (res.status === 404) value = { found: false };
  else if (!res.ok) throw new Error(`ORCID ${res.status}`);
  else {
    const r = await res.json();
    const n = r?.person?.name ?? {};
    const given = n['given-names']?.value ?? '';
    const family = n['family-name']?.value ?? '';
    value = {
      found: true,
      // Profil egasi ismini yashirgan bo'lishi mumkin
      name: [given, family].filter(Boolean).join(' ') || n['credit-name']?.value || '',
      works: Array.isArray(r?.['activities-summary']?.works?.group) ? r['activities-summary'].works.group.length : null,
    };
  }
  if (cache.size > 2000) cache.clear();
  cache.set(id, { at: Date.now(), value });
  return value;
}

export const GET = route(async (req) => {
  const raw = new URL(req.url).searchParams.get('id') ?? '';
  if (!isOrcid(raw)) fail(400, 'invalid');
  if (limited(`orcid:${clientKey(req)}`, 20, 10 * 60 * 1000)) fail(429, 'rate');
  const id = orcidId(raw);
  try {
    const v = await lookup(id);
    return NextResponse.json({ ok: true, id, ...v }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    fail(502, 'unavailable');
  }
});
