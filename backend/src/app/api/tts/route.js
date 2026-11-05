import { MAX_TEXT, VOICES, cyrToLatin, getAudio } from '@/lib/tts';

/** GET /api/tts?text=...&lang=uz|ru|en&voice=female|male → audio/mpeg */
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const lang = VOICES[sp.get('lang')] ? sp.get('lang') : 'uz';
  const gender = sp.get('voice') === 'male' ? 'male' : 'female';
  let text = (sp.get('text') || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
  if (lang === 'uz') text = cyrToLatin(text);
  if (!text) return new Response('text required', { status: 400 });
  try {
    const audio = await getAudio(text, lang, gender);
    return new Response(audio, {
      headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(audio.length), 'Cache-Control': 'public, max-age=86400' },
    });
  } catch (err) {
    return new Response(`TTS error: ${err.message}`, { status: 502 });
  }
}
