// Ovozli o'qish: Microsoft Edge "Read Aloud" neyron ovozlari (msedge-tts) — bepul, kalit talab qilmaydi.
// Brauzer bu xizmatga to'g'ridan-to'g'ri ulana olmaydi, shuning uchun so'rov server orqali o'tadi.
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

export const VOICES = {
  uz: { female: 'uz-UZ-MadinaNeural', male: 'uz-UZ-SardorNeural' },
  ru: { female: 'ru-RU-SvetlanaNeural', male: 'ru-RU-DmitryNeural' },
  en: { female: 'en-US-JennyNeural', male: 'en-US-GuyNeural' },
};
export const MAX_TEXT = 600;
const CACHE_SIZE = 400;
const TIMEOUT = 15000;

// O'zbekcha ovoz faqat lotin yozuvini o'qiydi — kirill matni lotinga o'giriladi
const CYR = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh',
  ъ: 'ʼ', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'oʻ', қ: 'q', ғ: 'gʻ', ҳ: 'h',
};
const VOWELS = /[аеёиоуэюяўАЕЁИОУЭЮЯЎ]/;
export function cyrToLatin(text) {
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const low = ch.toLowerCase();
    let lat;
    if (low === 'е') lat = i === 0 || !/\p{L}/u.test(text[i - 1]) || VOWELS.test(text[i - 1]) ? 'ye' : 'e';
    else if (low in CYR) lat = CYR[low];
    else {
      out += ch;
      continue;
    }
    out += ch !== low && lat ? lat[0].toUpperCase() + lat.slice(1) : lat;
  }
  return out;
}

const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const cache = (globalThis.__oakTtsCache ??= new Map()); // kalit → Promise<Buffer>

async function synthesize(text, voice) {
  const tts = new MsEdgeTTS();
  let timer;
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(escapeXml(text));
    const read = (async () => {
      const parts = [];
      for await (const c of audioStream) parts.push(c);
      return Buffer.concat(parts);
    })();
    const audio = await Promise.race([
      read,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('TTS timeout')), TIMEOUT);
      }),
    ]);
    if (!audio.length) throw new Error('Empty audio');
    return audio;
  } finally {
    clearTimeout(timer);
    tts.close();
  }
}

export function getAudio(text, lang, gender) {
  const voice = VOICES[lang][gender];
  const key = `${voice}|${text}`;
  if (cache.has(key)) {
    const hit = cache.get(key);
    cache.delete(key); // LRU: oxirgi ishlatilgan oxiriga o'tadi
    cache.set(key, hit);
    return hit;
  }
  const job = synthesize(text, voice);
  cache.set(key, job);
  job.catch(() => cache.delete(key));
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value);
  return job;
}
