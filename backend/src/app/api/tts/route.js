import { limited, readLimit } from '@/lib/http';
import { MAX_TEXT, VOICES, cyrToLatin, getAudio, hasAudio, ttsEnabled } from '@/lib/tts';
import { TtsBusyError } from '@/lib/tts-gate';
import { toOldLatin } from '@/lib/alifbo';

const HOUR = 60 * 60 * 1000;
const MAX_FRESH_PER_HOUR = 5000; // Butun sayt bo'yicha: server bepul tashqi xizmatga proksi bo'lib qolmasin

// 503 da sayt shu sessiyada brauzer ovoziga o'tadi
const unavailable = () => new Response('TTS unavailable', { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } });

/** GET /api/tts?text=...&lang=uz|ru|en&voice=female|male → audio/mpeg */
export async function GET(req) {
  if (!ttsEnabled()) return unavailable();
  const over = readLimit(req, 'tts', 120);
  if (over) return over;
  const sp = new URL(req.url).searchParams;
  const lang = Object.hasOwn(VOICES, sp.get('lang') ?? '') ? sp.get('lang') : 'uz';
  const gender = sp.get('voice') === 'male' ? 'male' : 'female';
  let text = (sp.get('text') || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
  // Ovoz eski lotin yozuvini (oʻ, gʻ, sh, ch) tushunadi: yangi harflar unga qaytariladi
  if (lang === 'uz') text = toOldLatin(cyrToLatin(text));
  if (!text) return new Response('text required', { status: 400 });
  if (!hasAudio(text, lang, gender) && limited('tts-global', MAX_FRESH_PER_HOUR, HOUR)) return unavailable();
  try {
    const audio = await getAudio(text, lang, gender);
    return new Response(audio, {
      headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(audio.length), 'Cache-Control': 'public, max-age=86400' },
    });
  } catch (err) {
    if (err instanceof TtsBusyError) return unavailable();
    console.error('[tts]', err);
    return new Response('TTS error', { status: 502 });
  }
}
