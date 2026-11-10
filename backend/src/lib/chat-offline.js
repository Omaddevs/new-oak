// Yordamchining sun'iy intellektsiz rejimi: ANTHROPIC_API_KEY berilmagan yoki AI vaqtincha ishlamaganda.
// Savolga saytdan qidirib javob tuzadi: FAQ javobi, mos sahifalar, reestr va himoya e'lonlari.
import { foldSearch, searchTerms } from './search-fold.js';
import { searchDefenses, searchRegisters, searchSite } from './chat-knowledge';
import { getDb } from './db';
import { latinToCyrillic } from './translit';

/* ---------- Til ---------- */
const UZ_CYR = /[ўқғҳ]|\b(учун|керак|нечта|қандай|қаерда|билан|ҳақида|бўлади)\b/i;
const EN = /\b(what|how|where|which|who|when|the|is|are|do|does|can|for|of|hello|hi|please|need|required)\b/i;

export function detectLang(text, uiLang = 'uz') {
  if (/[а-яё]/i.test(text)) return UZ_CYR.test(text) ? 'uzc' : 'ru';
  if (/[a-z]/i.test(text)) return EN.test(text) ? 'en' : (uiLang === 'en' ? 'en' : 'uz');
  return uiLang;
}

/* ---------- Kalit so'zlar ---------- */
// Rus va ingliz savollari sayt tiliga (o'zbekcha) keltiriladi
const TRANSLATE = [
  [/стат(ья|ьи|ей)|публикац|article|paper|publication/i, 'maqola'],
  [/специальн|specialt/i, 'ixtisoslik'],
  [/защит|defen[cs]e/i, 'himoya'],
  [/диссертац|dissertation|thesis/i, 'dissertatsiya'],
  [/степен|degree/i, 'daraja'],
  [/звани|academic title|\brank\b/i, 'unvon'],
  [/нострифик|nostrific|recogni[sz]/i, 'nostrifikatsiya'],
  [/совет|council/i, 'kengash'],
  [/документ|document/i, 'hujjat'],
  [/журнал|journal/i, 'jurnal'],
  [/вакан|vacanc|\bjobs?\b/i, 'bosh ish orinlari'],
  [/руковод|leadership|chairman|management/i, 'rahbariyat'],
  [/закон|\blaws?\b/i, 'qonun'],
  [/реестр|regist/i, 'reestr'],
  [/шифр|\bcode\b/i, 'shifr'],
  [/перечень|список|\blist\b/i, 'royxati'],
  [/науч|scien/i, 'ilmiy'],
  [/услуг|service/i, 'xizmat'],
];
const CONTACT = /bog[‘'ʻ`]?lan|aloqa|telefon|manzil|qabul|kontakt|контакт|связ|телефон|адрес|приём|contact|phone|address|reach|e-?mail|ish vaqti|режим|working hours/i;
const GREETING = /^(salom|assalomu alaykum|assalom|hayrli kun|привет|здравствуйте|добрый день|hello|hi|hey|good (morning|afternoon|day)|салом|ассалому алайкум)[\s!.,?]*$/i;

const STOP = new Set([
  'uchun', 'nechta', 'necha', 'kerak', 'kerakmi', 'qanday', 'qanaqa', 'qayerda', 'qaerda', 'qayerdan', 'bilan', 'haqida', 'togrisida',
  'bormi', 'mumkin', 'mumkinmi', 'nima', 'nimalar', 'men', 'meni', 'menga', 'bu', 'va', 'ham', 'qachon', 'qaysi', 'olish', 'olsam',
  'boladi', 'bolishi', 'iltimos', 'ayting', 'aytib', 'bering', 'salom', 'qilish', 'qilinadi', 'qilsam', 'kim', 'nechanchi', 'yoki',
  'как', 'что', 'где', 'для', 'нужно', 'сколько', 'какие', 'какой', 'можно', 'это', 'мне', 'или', 'при', 'про', 'есть', 'ли',
  'what', 'how', 'where', 'which', 'the', 'is', 'are', 'do', 'does', 'can', 'for', 'of', 'to', 'a', 'an', 'in', 'on', 'my', 'many', 'much', 'need', 'required', 'please', 'about', 'and', 'or', 'with', 'get', 'there',
].map(foldSearch));

function queryTerms(text, lang) {
  const extra = TRANSLATE.filter(([re]) => re.test(text)).map(([, uz]) => uz).join(' ');
  // Rus/ingliz savolida sayt (o'zbekcha) so'zlari va qisqartmalar (PhD, DSc, raqamlar) bilan qidiriladi;
  // tarjimasi topilmagan so'zlar (masalan, familiya) ham qoladi, lekin umumiy so'zlar tashlanadi
  if ((lang === 'ru' || lang === 'en') && extra) {
    const keep = (text.match(/\b([A-Z][A-Za-z]{1,5}|\d[\d.]*)\b/g) ?? []).join(' ');
    return searchTerms(`${extra} ${keep}`).filter((t) => !STOP.has(t)).slice(0, 8);
  }
  return searchTerms(`${text} ${extra}`).filter((t) => !STOP.has(t)).slice(0, 8);
}

/* ---------- Matnlar ---------- */
const T = {
  uz: {
    hello: 'Assalomu alaykum! Men OAK saytining yordamchisiman. Savolingizni yozing — masalan, ilmiy daraja, dissertatsiya himoyasi, ixtisosliklar yoki hujjatlar haqida.',
    faq: 'Ko‘p beriladigan savollar bo‘limida shunday javob bor:',
    found: 'Saytda savolingizga mos ma’lumotlar topildi:',
    registers: 'Ochiq reestrlarda topilganlar',
    defenses: 'Himoya e’lonlarida topilganlar',
    more: 'Batafsil',
    total: (n) => `jami ${n} ta`,
    none: 'Afsuski, saytda bu savolga aniq javob topilmadi. Savolni boshqacha so‘zlar bilan yozib ko‘ring yoki **“Adminga yozish”** bo‘limi orqali OAK xodimlariga murojaat qiling.',
    contactTitle: 'OAK bilan bog‘lanish:',
    address: 'Manzil', phone: 'Telefon', trust: 'Ishonch telefoni', email: 'E-mail', hours: 'Ish vaqti',
    contactMore: 'Onlayn murojaat: [Bog‘lanish sahifasi](/boglanish) yoki shu oynadagi **“Adminga yozish”**.',
    uzNote: '',
  },
  ru: {
    hello: 'Здравствуйте! Я помощник сайта ВАК. Задайте вопрос — например, об учёных степенях, защите диссертаций, специальностях или документах.',
    faq: 'В разделе «Часто задаваемые вопросы» есть такой ответ:',
    found: 'На сайте найдены подходящие материалы:',
    registers: 'Найдено в открытых реестрах',
    defenses: 'Найдено в объявлениях о защитах',
    more: 'Подробнее',
    total: (n) => `всего ${n}`,
    none: 'К сожалению, точного ответа на сайте не нашлось. Попробуйте сформулировать иначе или напишите сотрудникам ВАК через **«Написать админу»**.',
    contactTitle: 'Контакты ВАК:',
    address: 'Адрес', phone: 'Телефон', trust: 'Телефон доверия', email: 'E-mail', hours: 'Время работы',
    contactMore: 'Онлайн-обращение: [страница контактов](/boglanish) или **«Написать админу»** в этом окне.',
    uzNote: '_Материалы сайта приведены на узбекском языке._',
  },
  en: {
    hello: 'Hello! I’m the HAC website assistant. Ask me a question — for example, about academic degrees, dissertation defenses, specialties or documents.',
    faq: 'The FAQ section has this answer:',
    found: 'Here is what I found on the site:',
    registers: 'Found in the open registers',
    defenses: 'Found in defense announcements',
    more: 'More',
    total: (n) => `${n} in total`,
    none: 'Sorry, I couldn’t find an exact answer on the site. Try rephrasing, or contact HAC staff via **“Message staff”**.',
    contactTitle: 'Contacting the HAC:',
    address: 'Address', phone: 'Phone', trust: 'Helpline', email: 'Email', hours: 'Working hours',
    contactMore: 'Online request: [Contacts page](/boglanish) or **“Message staff”** in this window.',
    uzNote: '_The site content is in Uzbek._',
  },
};
T.uzc = T.uz; // kirillga javob tayyor bo'lgach o'giriladi (toCyrillic)

/** Havola manzillariga tegmasdan kirillga o'giradi */
const toCyrillic = (md) => md.split(/(\]\([^)]*\))/).map((part, i) => (i % 2 ? part : latinToCyrillic(part))).join('');

const clip = (s, n) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, '')}…` : s);
const oneLine = (s) => s.replace(/\s+/g, ' ').trim();

function contacts(L) {
  const org = JSON.parse(getDb().prepare("SELECT value FROM settings WHERE key = 'org'").pluck().get() ?? '{}');
  return [
    `**${L.contactTitle}**`,
    '',
    org.address && `- ${L.address}: ${org.address}`,
    org.phone && `- ${L.phone}: +998 ${org.phone}`,
    org.trustPhone && `- ${L.trust}: +998 ${org.trustPhone}`,
    org.email && `- ${L.email}: ${org.email}`,
    org.workHours && `- ${L.hours}: ${org.workHours}`,
    '',
    L.contactMore,
  ].filter((l) => typeof l === 'string').join('\n');
}

/** Javob matnini tuzadi (Markdown), savol yozilgan tilda */
export function offlineAnswer(question, uiLang = 'uz') {
  const answer = buildAnswer(question, uiLang);
  return detectLang(String(question ?? ''), uiLang) === 'uzc' ? toCyrillic(answer) : answer;
}

function buildAnswer(question, uiLang) {
  const text = String(question ?? '').trim();
  const lang = detectLang(text, uiLang);
  const L = T[lang] ?? T.uz;
  if (GREETING.test(text)) return L.hello;

  const terms = queryTerms(text, lang);
  const wantsContact = CONTACT.test(text);
  if (wantsContact && terms.length <= 3) return contacts(L);
  if (!terms.length) return wantsContact ? contacts(L) : L.none;

  const q = terms.join(' ');
  const parts = [];
  const results = searchSite(q, 6, { full: true }).filter((r) => r.coverage >= 0.5);
  const top = results[0];

  // Ism-familiyaga o'xshash savol (2–4 so'z, saytda to'liq mos sahifa yo'q): avval reestr va himoya e'lonlari
  const people = [];
  if (terms.length <= 4 && (!top || top.coverage < 1)) {
    const reg = searchRegisters(q, 4);
    if (reg.total > 0 && reg.total <= 50) {
      people.push('', `**${L.registers}** (${L.total(reg.total)}):`);
      for (const r of reg.items) people.push(`- ${Object.values(r.row).filter(Boolean).join(' · ')} — [${r.register}](${r.url})`);
    }
    // Faqat talabgorning o'zi mos kelganlari (ilmiy rahbar yoki opponent sifatida tilga olinganlar emas)
    const def = searchDefenses(q, 20);
    const own = def.items.filter((d) => terms.every((t) => foldSearch(`${d.person} ${d.title}`).includes(t))).slice(0, 4);
    if (own.length) {
      people.push('', `**${L.defenses}**:`);
      for (const d of own) people.push(`- [${clip(oneLine(d.title), 100)}](${d.url}) · ${d.date}`);
    }
  }
  if (people.length) {
    parts.push(...people.slice(1));
    if (L.uzNote) parts.push('', L.uzNote);
    return parts.join('\n');
  }

  if (top?.kind === 'faq' && top.titleCoverage >= 0.5) {
    parts.push(L.faq, '', `**${oneLine(top.title)}**`, '', clip(top.text.trim(), 1400), '', `${L.more}: [${oneLine(top.title).slice(0, 60)}…](${top.url})`);
  } else if (results.length) {
    parts.push(L.found, '');
    const seen = new Set();
    for (const r of results) {
      if (seen.has(r.url) || seen.size >= 4) continue;
      seen.add(r.url);
      parts.push(`- [${clip(oneLine(r.title), 90)}](${r.url}) — ${clip(oneLine(r.snippet), 170)}`);
    }
  }

  if (!parts.length) return wantsContact ? contacts(L) : `${L.none}\n\n${contacts(L)}`;
  if (wantsContact) parts.push('', contacts(L));
  if (L.uzNote) parts.push('', L.uzNote);
  return parts.join('\n');
}

const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** chatReply bilan bir xil hodisalar: yozilayotgandek bo'lib-bo'lib */
export async function* offlineReply(history, { signal, lang } = {}) {
  const question = history.filter((m) => m.role === 'user').at(-1)?.content ?? '';
  yield { type: 'status', tool: 'search' };
  let answer;
  try {
    answer = offlineAnswer(question, lang);
  } catch (err) {
    console.error('[chat] offline', err);
    yield { type: 'error', code: 'failed' };
    return;
  }
  await sleep(250);
  const chunks = answer.match(/\S+\s*|\s+/g) ?? [];
  for (let i = 0; i < chunks.length; i += 3) {
    if (signal?.aborted) return;
    yield { type: 'text', text: chunks.slice(i, i + 3).join('') };
    await sleep(18);
  }
  yield { type: 'done' };
}
