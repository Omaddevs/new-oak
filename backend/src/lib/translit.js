// NUSXA: src/i18n/translit.js (sayt). Backend alohida loyiha va undan tashqaridagi faylni import qila olmaydi.
// U yerda o'zgarsa, shu faylni ham yangilang. Ishlatilishi: obunachilarga xat (src/lib/mail.js).
// O'zbek tili: lotin (yangi alifbo: ö, ğ, ş, ç) ↔ kirill transliteratsiyasi.
// Eski lotin yozuvi (o‘, g‘, sh, ch) ham to'g'ri o'qiladi. Rus va ingliz matnlari, havolalar,
// e-pochta, fayl nomlari va brend nomlari o'zgarmaydi.

const APOS = '‘’ʻʼ`´\'';
const isApos = (c) => c !== undefined && APOS.includes(c);
const LAT_VOWEL = /[aeiouöAEIOUÖ]/;
const CYR_VOWEL = /[аеёиоуэюяўАЕЁИОУЭЮЯЎ]/;

// ---------- Til aniqlash ----------
const UZ_CYR_MARK = /[ўқғҳЎҚҒҲ]/;
const RU_MARK = /[ыщЫЩ]/;
const RU_WORDS = /(^|[\s(«“"])(и|в|на|по|для|при|от|из|не|что|как|это|или|также|года|лет|о|об|с|к|со|ко|во|за|под|над|без|до)(?=[\s,.;:)»”"]|$)/i;
const UZ_LAT_MARK = /[öğşçÖĞŞÇ]|[oOgG][‘’ʻʼ'`]|[a-z][’ʼ][a-z]/;
const EN_WORDS = /\b(the|and|of|for|with|to|in|on|is|are|by|from|at|an|this|that|your|our|all|rights|reserved)\b/gi;

/** Kirill matn rus tilidami (o'zbek kirill emas) */
export const isRussian = (s) => !UZ_CYR_MARK.test(s) && (RU_MARK.test(s) || RU_WORDS.test(s));

/** Lotin matn ingliz tilidami (o'zbek lotin emas) */
export function isEnglish(s) {
  if (UZ_LAT_MARK.test(s)) return false;
  const n = (s.match(EN_WORDS) || []).length;
  return n >= 2 || (n === 1 && s.split(/\s+/).length <= 4);
}

// ---------- Himoyalangan bo'laklar: havola, e-pochta, domen, fayl ----------
const PROTECT = new RegExp([
  String.raw`\{\w+\}`, // {n} — interfeys matnidagi o'rinbosar
  String.raw`\]\((?:[^()\s]|\([^()\s]*\))+\)`, // [matn](havola) — havola qismi
  String.raw`https?:\/\/[^\s)\]»”"]+`,
  String.raw`www\.[^\s)\]»”"]+`,
  String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`,
  String.raw`\b[\w-]+(?:\.[\w-]+)*\.(?:uz|com|org|ru|net|gov|edu|io|info|int)\b(?:\/[^\s)\]»”"]*)?`,
  String.raw`\b[\w-]+\.(?:pdf|docx?|xlsx?|pptx?|jpe?g|png|zip|rar|mp4|mp3|csv|json|xml)\b`,
].join('|'), 'gi');

/** Matnning himoyalanmagan qismlarigagina fn qo'llanadi */
function mapUnprotected(str, fn) {
  let out = '';
  let last = 0;
  for (const m of str.matchAll(PROTECT)) {
    out += fn(str.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + fn(str.slice(last));
}

// Transliteratsiya qilinmaydigan so'zlar (brend, qisqartma, format)
const KEEP = new Set([
  'facebook', 'telegram', 'youtube', 'instagram', 'twitter', 'google', 'linkedin', 'whatsapp', 'scopus', 'web', 'science',
  'wos', 'creative', 'commons', 'attribution', 'international', 'phd', 'dsc', 'orcid', 'issn', 'isbn', 'doi', 'pdf',
  'doc', 'docx', 'xls', 'xlsx', 'csv', 'json', 'xml', 'zip', 'rar', 'jpg', 'png', 'mp4', 'mp3', 'url', 'id', 'oneid',
  'mobile-id', 'e-mail', 'email', 'fibertech', 'it', 'ict', 'uzbekcoders', 'egov', 'impact', 'factor', 'clarivate',
  'elsevier', 'springer', 'wiley', 'crossref', 'wi-fi', 'gmail', 'ok', 'sms', 'qr', 'usb', 'dvd', 'cd', 'ip', 'oak.uz',
]);
const ROMAN = /^(?:[IVXLCDM]{2,}|[IVX])$/;

// ---------- Lotin → kirill ----------
const L2C = {
  a: 'а', b: 'б', c: 'ц', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н',
  o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'х', z: 'з',
  ö: 'ў', ğ: 'ғ', ş: 'ш', ç: 'ч',
};

// Imloda harfma-harf mos kelmaydigan o'zlashma so'z o'zaklari (lotin o'zak → kirill)
const L2C_ROOTS = [
  ['konsentr', 'концентр'], ['konsep', 'концеп'], ['konsert', 'концерт'], ['konsern', 'концерн'],
  ['prinsip', 'принцип'], ['sentr', 'центр'], ['sement', 'цемент'], ['sikl', 'цикл'], ['sirk', 'цирк'],
  ['sitat', 'цитат'], ['sivil', 'цивил'], ['sensur', 'цензур'], ['ssenari', 'сценари'], ['kansler', 'канцлер'],
  ['obyekt', 'объект'], ['subyekt', 'субъект'], ['inyeksi', 'инъекци'], ['pensiya', 'пенсия'],
  ['ekspansiya', 'экспансия'], ['akademik', 'академик'], ['sex', 'цех'],
];
// sex — faqat butun so'z bo'lganda (seksiya, seksiyalar emas)
const ROOT_WHOLE = new Set(['sex']);

/** Bitta so'z (faqat harflar va ichki apostroflar) */
function latWordToCyr(w) {
  const lower = w.toLowerCase();
  if (KEEP.has(lower) || ROMAN.test(w)) return w;
  // Ichida katta harf bor aralash so'z (OneID, iPhone) — brend
  if (/^[a-z]+[A-Z]/.test(w)) return w;

  const out = []; // [kirill, katta harfmi]
  let i = 0;
  const up = (k) => w[k] !== w[k].toLowerCase();
  while (i < w.length) {
    // O'zaklar faqat so'z boshida
    if (i === 0) {
      const root = L2C_ROOTS.find(([lat]) => lower.startsWith(lat) && (!ROOT_WHOLE.has(lat) || lower === lat));
      if (root) {
        const allUp = w.slice(0, root[0].length) === w.slice(0, root[0].length).toUpperCase();
        [...root[1]].forEach((ch, k) => out.push([ch, allUp || (k === 0 && up(0))]));
        i = root[0].length;
        continue;
      }
    }
    const c = lower[i];
    const n = lower[i + 1];
    const prev = i > 0 ? lower[i - 1] : '';
    const U = up(i);
    if ((c === 'o' || c === 'g') && isApos(w[i + 1])) { out.push([c === 'o' ? 'ў' : 'ғ', U]); i += 2; continue; }
    if (c === 's' && n === 'h') { out.push(['ш', U]); i += 2; continue; }
    if (c === 'c' && n === 'h') { out.push(['ч', U]); i += 2; continue; }
    if (c === 'y' && n && 'oaue'.includes(n)) { out.push([{ o: 'ё', a: 'я', u: 'ю', e: 'е' }[n], U]); i += 2; continue; }
    if (c === 'y') { out.push(['й', U]); i += 1; continue; }
    if (c === 't' && n === 's') {
      // ts → ц: o'zlashma so'zlarda (-tsiya, -tsion, litsey, dotsent); "ketsa", "etsin" — ц emas
      const rest = lower.slice(i + 2);
      if (i === 0 || /^(iy|i[aeou]|e|io|ikl|ent|ept)/.test(rest)) { out.push(['ц', U]); i += 2; continue; }
    }
    if (c === 'e') {
      out.push([i === 0 || LAT_VOWEL.test(prev) ? 'э' : 'е', U]); i += 1; continue;
    }
    if (isApos(w[i])) {
      // Tutuq belgisi (ma’lumot, san’at) → ъ; "Is’hoq" dagi ajratuvchi — kirillda kerak emas
      if (!(prev === 's' && n === 'h')) out.push(['ъ', false]);
      i += 1; continue;
    }
    out.push([L2C[c] ?? w[i], U]);
    i += 1;
  }
  let res = '';
  out.forEach(([ch, U]) => { res += U ? ch.toUpperCase() : ch; });
  // -nsiya, -ksiya, -psiya o'zlashmalarda: konferensiya → конференция, funksiya → функция
  if (!/пенси|экспанси/i.test(res)) res = res.replace(/([нкпНКП])([сС])(?=ия|ИЯ|ион|ИОН)/g, (m, a, sc) => a + (sc === 'С' ? 'Ц' : 'ц'));
  return res;
}

const LAT_WORD = new RegExp(String.raw`[A-Za-zÖöĞğŞşÇç]+(?:[${APOS}][A-Za-zÖöĞğŞşÇç]+)*(?:-[A-Za-zÖöĞğŞşÇç]+(?:[${APOS}][A-Za-zÖöĞğŞşÇç]+)*)*`, 'g');

/** O'zbek lotin matn → kirill */
export function latinToCyrillic(str) {
  if (!str || !/[A-Za-zÖöĞğŞşÇç]/.test(str) || isEnglish(str)) return str;
  return mapUnprotected(str, (part) => part.replace(LAT_WORD, (w) => {
    if (KEEP.has(w.toLowerCase())) return w;
    return w.split('-').map(latWordToCyr).join('-');
  }));
}

// ---------- Kirill → lotin (yangi alifbo) ----------
const C2L = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n',
  о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ч: 'ç', ш: 'ş', щ: 'şç', ы: 'i', э: 'e',
  ў: 'ö', қ: 'q', ғ: 'ğ', ҳ: 'h', ё: 'yo', ю: 'yu', я: 'ya',
};
const CYR_LETTER = /[А-Яа-яЁёЎўҚқҒғҲҳ]/;

function cyrWordToLat(w) {
  let res = '';
  const lower = w.toLowerCase();
  const allUp = w.length > 1 && w === w.toUpperCase();
  for (let i = 0; i < w.length; i += 1) {
    const c = lower[i];
    const prev = i > 0 ? lower[i - 1] : '';
    const next = lower[i + 1];
    const U = w[i] !== c;
    let t;
    if (c === 'е') t = i === 0 || CYR_VOWEL.test(prev) || prev === 'ъ' || prev === 'ь' ? 'ye' : 'e';
    else if (c === 'ц') t = i === 0 || !CYR_VOWEL.test(prev) ? 's' : 'ts';
    else if (c === 'ъ') t = next === 'е' ? '' : '’';
    else if (c === 'ь') t = '';
    else t = C2L[c] ?? w[i];
    if (U && t) {
      // Ё, Ю, Я, Ш... — butun so'z katta harfda bo'lsa YO, aks holda Yo
      t = allUp || (next && w[i + 1] !== next && CYR_LETTER.test(w[i + 1])) ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1);
    }
    res += t;
  }
  return res;
}

/** O'zbek kirill matn → lotin (yangi alifbo). Rus matni o'zgarmaydi */
export function cyrillicToLatin(str) {
  if (!str || !CYR_LETTER.test(str) || isRussian(str)) return str;
  return str.replace(/[А-Яа-яЁёЎўҚқҒғҲҳ]+/g, cyrWordToLat);
}

/** Qidiruv uchun: har qanday yozuvdagi matn → bir xil lotin shakl (kichik harf, eski alifbo yangiga) */
export function foldScript(s = '') {
  return String(s).toLowerCase()
    .replace(/[а-яёўқғҳ]+/g, (w) => cyrWordToLat(w))
    .replace(/g[‘’ʻʼ`´']/g, 'ğ').replace(/o[‘’ʻʼ`´']/g, 'ö')
    .replace(/sh/g, 'ş').replace(/ch/g, 'ç')
    .replace(/[‘’ʻʼ`´']/g, '\'');
}
