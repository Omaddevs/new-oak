// Ovozli o'qish dvigateli.
// - Asosiy: neyron ovozlar (/api/tts — server/tts.js): o'zbekcha, ruscha, inglizcha tabiiy talaffuz
// - Zaxira: Web Speech API (server javob bermasa) — uz → tr → standart ovoz
// - Matn gaplarga bo'linadi; keyingi gap oldindan yuklanadi (pauzasiz o'qish uchun)
// - O'qilayotgan element ramka bilan, Web Speech'da so'z ham CSS Highlight API bilan belgilanadi

import { detectLang } from './text';

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
const webSpeech = !!synth && typeof window.SpeechSynthesisUtterance === 'function';
const audio = typeof Audio === 'function' ? new Audio() : null;
export const speechSupported = webSpeech || !!audio;

// Neyron ovoz: server ishlamasa (masalan, statik hosting) — Web Speech'ga o'tiladi
const TTS_URL = '/api/tts';
const SILENT = 'data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const AUDIO_CACHE = 40;
let cloud = !!audio;
let unlocked = false;
const clips = new Map(); // url → Promise<objectURL>

const MAX_CHUNK = 180;
const LANG_TAGS = { uz: 'uz-UZ', 'uz-cyrl': 'uz-UZ', ru: 'ru-RU', en: 'en-US' };
// O'zbekcha ovoz bo'lmasa: lotin yozuvini turkcha ovoz, kirillni ruscha ovoz tushunarliroq o'qiydi
const FALLBACKS = { uz: ['uz', 'tr'], 'uz-cyrl': ['uz', 'ru'], ru: ['ru'], en: ['en'] };

let voices = [];
let opts = { rate: 1, lang: 'auto', gender: 'female' };
let chunks = []; // [{ text, offset, seg }]
let index = 0;
let gen = 0; // eski utterance hodisalarini e'tiborsiz qoldirish uchun
let current = null; // Chrome GC xatosidan himoya: utterance havolasi saqlanadi
let startTimer = 0;
let state = { status: 'idle', source: null, element: null };
const listeners = new Set();

const emit = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn(state));
};

export const getSpeechState = () => state;
export function subscribeSpeech(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ---------- Brauzer ovozlari (zaxira) ----------
function loadVoices() {
  voices = synth.getVoices();
}
if (synth) {
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);
}

const norm = (l) => (l || '').toLowerCase().replace('_', '-');
const rank = (v) => (/natural|online|neural/i.test(v.name) ? 0 : v.localService ? 1 : 2);

function pickVoice(lang) {
  for (const p of FALLBACKS[lang] || [lang]) {
    const list = voices.filter((v) => norm(v.lang).startsWith(p)).sort((a, b) => rank(a) - rank(b));
    if (list.length) return list[0];
  }
  return null;
}

/** O'qish tili: tanlangan til yoki (avtomatik rejimda) matnning o'z tili */
const langOf = (seg) => (opts.lang === 'auto' ? seg.lang : opts.lang);

export function configureSpeech(next) {
  opts = { ...opts, ...next };
  if (audio) audio.playbackRate = opts.rate;
}

// ---------- Neyron ovoz (audio fayllar) ----------
function clipUrl(c) {
  const lang = langOf(c.seg).replace('-cyrl', '');
  return `${TTS_URL}?${new URLSearchParams({ text: c.text.trim(), lang, voice: opts.gender })}`;
}

function loadClip(c) {
  const url = clipUrl(c);
  if (!clips.has(url)) {
    const job = fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.status))))
      .then((b) => URL.createObjectURL(b));
    job.catch(() => clips.delete(url));
    clips.set(url, job);
    if (clips.size > AUDIO_CACHE) {
      const [old, oldJob] = clips.entries().next().value;
      clips.delete(old);
      oldJob.then((u) => URL.revokeObjectURL(u), () => {});
    }
  }
  return clips.get(url);
}

function speakCloud(i, c) {
  const myGen = gen;
  loadClip(c).then(
    (src) => {
      if (gen !== myGen) return;
      audio.src = src;
      audio.playbackRate = opts.rate;
      audio.onended = () => gen === myGen && speakChunk(i + 1);
      if (state.status === 'speaking') audio.play().catch(() => gen === myGen && fallback(i));
      if (chunks[i + 1]) loadClip(chunks[i + 1]).catch(() => {});
    },
    () => gen === myGen && fallback(i)
  );
}

// Server javob bermadi — shu sessiyada Web Speech ishlatiladi
function fallback(i) {
  cloud = false;
  speakChunk(i);
}

// ---------- Belgilash (ramka + so'z) ----------
const highlightOK = typeof CSS !== 'undefined' && 'highlights' in CSS && typeof window.Highlight === 'function';
function clearWord() {
  if (highlightOK) CSS.highlights.delete('a11y-word');
}
function markWord(seg, at, len) {
  if (!highlightOK || !seg.map?.length) return;
  if (!len) len = (seg.text.slice(at).match(/^\S+/) || [''])[0].length || 1;
  const hit = seg.map.find((m) => at >= m.start && at < m.end);
  if (!hit || !hit.node.isConnected) return;
  try {
    const r = new Range();
    r.setStart(hit.node, at - hit.start);
    r.setEnd(hit.node, Math.min(at + len, hit.end) - hit.start);
    CSS.highlights.set('a11y-word', new window.Highlight(r));
  } catch {
    clearWord();
  }
}

// ---------- Bo'laklash ----------
function split(text) {
  const out = [];
  const re = /[^.!?…;:\n]+[.!?…;:\n]*/g;
  let m;
  while ((m = re.exec(text))) {
    let piece = m[0];
    let off = m.index;
    while (piece.length > MAX_CHUNK) {
      let cut = piece.lastIndexOf(',', MAX_CHUNK);
      if (cut < 40) cut = piece.lastIndexOf(' ', MAX_CHUNK);
      if (cut < 40) cut = MAX_CHUNK;
      out.push({ text: piece.slice(0, cut + 1), offset: off });
      piece = piece.slice(cut + 1);
      off += cut + 1;
    }
    if (piece.trim()) out.push({ text: piece, offset: off });
  }
  return out;
}

// ---------- O'qish ----------
function speakChunk(i) {
  const myGen = gen;
  const c = chunks[i];
  if (!c) {
    finish();
    return;
  }
  index = i;
  const seg = c.seg;
  if (state.element !== seg.el) emit({ element: seg.el || null });
  clearWord();
  if (cloud) {
    speakCloud(i, c);
    return;
  }
  if (!webSpeech) {
    finish();
    return;
  }

  const lang = langOf(seg);
  const u = new SpeechSynthesisUtterance(c.text);
  u.rate = opts.rate;
  const voice = pickVoice(lang);
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  } else {
    u.lang = LANG_TAGS[lang] || document.documentElement.lang || 'uz-UZ';
  }
  u.onboundary = (e) => {
    if (gen !== myGen || (e.name && e.name !== 'word')) return;
    markWord(seg, c.offset + e.charIndex, e.charLength);
  };
  u.onend = () => {
    if (gen === myGen) speakChunk(i + 1);
  };
  u.onerror = (e) => {
    if (gen !== myGen || e.error === 'interrupted' || e.error === 'canceled') return;
    speakChunk(i + 1); // bitta gap o'qilmasa, keyingisiga o'tamiz
  };
  current = u;
  synth.resume(); // ba'zi brauzerlarda avvalgi pauza holati "qotib" qoladi
  synth.speak(u);
}

function finish() {
  current = null;
  clearWord();
  emit({ status: 'idle', source: null, element: null });
}

/**
 * Segmentlarni o'qish. Segment: { text, lang?, el?, map? }
 * Yangi so'rov joriy o'qishni to'xtatadi — bu faqat foydalanuvchi harakati bilan chaqiriladi.
 */
export function speakSegments(segments, source = 'text') {
  if (!speechSupported) return false;
  const list = [];
  for (const seg of segments) {
    if (!seg.text?.trim()) continue;
    if (!seg.lang) seg.lang = detectLang(seg.text, seg.el);
    for (const c of split(seg.text)) list.push({ ...c, seg });
  }
  if (!list.length) return false;
  gen += 1;
  clearTimeout(startTimer);
  audio?.pause();
  // Safari: audio faqat foydalanuvchi harakati ichida "ochiladi" — shu yerda bir marta jim ovoz ijro etamiz
  if (cloud && !unlocked) {
    unlocked = true;
    audio.src = SILENT;
    audio.play().catch(() => {});
  }
  const wasBusy = webSpeech && (synth.speaking || synth.pending);
  if (webSpeech) synth.cancel();
  chunks = list;
  index = 0;
  emit({ status: 'speaking', source, element: list[0].seg.el || null });
  // Chrome: cancel()dan keyin darhol speak() ba'zan yutib yuboriladi
  const myGen = gen;
  startTimer = setTimeout(() => gen === myGen && speakChunk(0), wasBusy ? 80 : 0);
  return true;
}

export const speakText = (text, opt = {}) => speakSegments([{ text, lang: opt.lang, el: opt.el }], opt.source);

export function pauseSpeech() {
  if (state.status !== 'speaking') return;
  emit({ status: 'paused' });
  if (cloud) {
    audio.pause(); // joyidan davom etadi
    return;
  }
  gen += 1;
  clearTimeout(startTimer);
  synth.cancel();
  clearWord();
}

export function resumeSpeech() {
  if (state.status !== 'paused') return;
  emit({ status: 'speaking' });
  if (cloud) {
    // Audio hali yuklanayotgan bo'lsa — yuklangach o'zi boshlanadi
    if (audio.src && audio.src !== SILENT && !audio.ended) audio.play().catch(() => fallback(index));
    return;
  }
  gen += 1;
  speakChunk(index);
}

export function stopSpeech() {
  if (!speechSupported) return;
  gen += 1;
  clearTimeout(startTimer);
  chunks = [];
  audio?.pause();
  if (webSpeech && (synth.speaking || synth.pending)) synth.cancel();
  if (state.status !== 'idle') finish();
}
