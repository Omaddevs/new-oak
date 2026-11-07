// Ovozli o'qish: Microsoft Edge "Read Aloud" neyron ovozlari (msedge-tts) — bepul, kalit talab qilmaydi.
// Brauzer bu xizmatga to'g'ridan-to'g'ri ulana olmaydi, shuning uchun so'rov server orqali o'tadi: tashrifchi IP manzili ketmaydi,
// lekin matn Microsoft serveriga yuboriladi. Bu rasmiy API emas. TTS_ENABLED=0 — o'chiradi, sayt brauzer ovozidan foydalanadi.
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { createAudioGate } from './tts-gate';

export const VOICES = {
  uz: { female: 'uz-UZ-MadinaNeural', male: 'uz-UZ-SardorNeural' },
  ru: { female: 'ru-RU-SvetlanaNeural', male: 'ru-RU-DmitryNeural' },
  en: { female: 'en-US-JennyNeural', male: 'en-US-GuyNeural' },
};
export const MAX_TEXT = 300; // Sayt matnni 180 belgilik bo'laklarga bo'ladi
const CACHE_BYTES = 64 * 1024 * 1024;
const MAX_ACTIVE = 8;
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

const gate = (globalThis.__oakTtsGate ??= createAudioGate({
  maxBytes: CACHE_BYTES,
  maxActive: MAX_ACTIVE,
  make: (key) => {
    const at = key.indexOf('|');
    return synthesize(key.slice(at + 1), key.slice(0, at));
  },
}));

const keyOf = (text, lang, gender) => `${VOICES[lang][gender]}|${text}`;
export const hasAudio = (text, lang, gender) => gate.has(keyOf(text, lang, gender));
export const getAudio = (text, lang, gender) => gate.get(keyOf(text, lang, gender));
export const ttsEnabled = () => process.env.TTS_ENABLED !== '0';
