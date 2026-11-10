// Yangi o'zbek lotin alifbosi: G‘ g‘ → Ğ ğ, O‘ o‘ → Ö ö, Sh sh → Ş ş, Ch ch → Ç ç.
// Kirill matnga, havolalarga, fayl nomlariga va inglizcha/lotincha (ilmiy) so'zlarga tegilmaydi.
// Bu fayl hech narsaga bog'liq emas (migratsiya ham ishlatadi).

const AP = "(?:\\\\?['‘’ʻʼ`])"; // JS manbasidagi \' ham hisobga olinadi
const L = 'A-Za-z\\u00C0-\\u024F';
const WORD = new RegExp(`[${L}](?:[${L}]|${AP}(?=[${L}]))*(?:(?<=[Gg])${AP}(?![${L}]))?`, 'g');
const RE_GO = new RegExp(`([GgOo])${AP}(?=[${L}])`, 'g');
const RE_G_END = new RegExp(`(?<=[${L}])([Gg])${AP}$`);
const NEEDS = new RegExp(`[GgOo]${AP}|[Ss][Hh]|[Cc][Hh]`);

// Havola, HTML teg, HTML belgi, e-pochta, fayl nomi va yo'l: o'zgarmaydi
const PROTECT = new RegExp([
  /\]\([^)\s]*\)/.source,
  /(?:https?:\/\/|www\.)[^\s)\]"'<>«»“”]+/.source,
  /<[^>]*>/.source,
  /&#?\w+;/.source,
  /[\w.+-]+@[\w-]+\.[\w.]+/.source,
  /(?<![\w\p{L}])\/[\w\-./%?=&#~]+/.source,
  /[\w\-%]+\.(?:pdf|docx?|xlsx?|pptx?|jpe?g|png|gif|webp|svg|zip|rar|mp[34]|csv|json|js|jsx|html?)\b/.source,
  /\\[nrtbfv0u]/.source,
].join('|'), 'giu');

// Inglizcha matn bo'lagi: bunday so'zlardan kamida ikkitasi bo'lsa, bo'lak o'zgartirilmaydi
const EN_HINTS = new Set(('the of and in for on with to by from an is are was at as its this that which journal international '
  + 'university studies research science sciences engineering technology technologies review institute applied advanced '
  + 'education management development society bulletin proceedings letters chemistry physics medical medicine '
  + 'vol volume issue pages sci chem phys lett energy materials conference int res').split(' '));

// O'zbek lotin yozuvida bo'lmaydigan birikmalar (w, th, ph, ck, ch'siz c) yoki so'z o'rtasidagi bosh harf: xorijiy so'z
const FOREIGN = /w|th|ph|ck|sch|c(?!h)/i;
const CAMEL = /[a-z][A-Z][a-z]/;

// Inglizcha, ilmiy lotincha nomlar, brendlar: so'z sifatida o'zgarmaydi (kichik harfda)
const SKIP = new Set((
  'research researches researcher researchers researching technology technologies technological technical technics technique tech '
  + 'english chemical chemicals chemistry biochemistry biochemical electrochemical electrochemistry petrochemical phytochemistry '
  + 'phytochemical photochemistry physicochemical geotechnical polytechnic teaching teacher teachers teach coaching torch ich ichs '
  + 'escherichia published publishing publisher publish publishes china chinese exchange interchange saccharomyces apache cho '
  + 'cha trichogramma trichogrammatidae fashion colchicum school schools preschool scholar scholars scholarly scholarship '
  + 'scholarships scholastic entrepreneurship archive archives helichrysum tash british mechanical mechanics mechanism '
  + 'mechanization trichophyton short approach approaches notch branch branches search machine machinery dashboard chart charts '
  + 'flash push chain architecture architect architectural chief trichoderma shadowing shadow which sheng chamomilla shimmer '
  + 'established establishment establishing turkish chlorella share shareholders sharable sho shift shifter march cichorium '
  + 'fresh relationship shield cash chen arch chaos show psychology psychological psychiatry psychologists fitch '
  + 'chenopodiaceae chenopodium shin rash shap workshop chip haemonchus peach chairman children child watch sketchbook sketch '
  + 'sketching rich richness czech echinops scratch chrysopa chrysopidae chrysops cytochrome shou mesh meshes patch sha '
  + 'chronicle chronicler chronic chronicles arachnida chelidonium change changes ranch echinococcus stochastic shigella shams '
  + 'sharp shoes eichhornia dash partnership washingtonian christopher michael chromosome sash kochia michigan concha workbench '
  + 'touch fisher friendship christ ranchero chirp checker check checks checking checkbox characterization characteristic '
  + 'characteristics cheek colletotrichum marshal marshallagia wishing foolishness lash sheep shine shea danish shela '
  + 'pectinibranchia sheffield arachis chanson epilachna chrysanthemum bruchidae richard tetranychus marsh schistosoma '
  + 'machiavellianism welsh chartered shape chamaecyparis armchair chalk shallow catch fishbone monacha hierarchy hierarchical '
  + 'choice shoelace flesh matching match voucher threshold shakti fellowship leadership echinostoma trichostrongylus dutch '
  + 'fisherman outreach reproachfully stitch shades chosen achillea ichthyosis couch chaga schedule chub archaeology '
  + 'flourishing flourish outstretched french scottish shiraz shiv swedish shanghai polish should achromobacter orchis '
  + 'onchocerca koch duchesnea sheets blanch chromatography richt chionaspis chico chlamydomonas shock chine chaperon chitosan '
  + 'archaic ouch shan dichters shoemaker chance bouche punish mitochondrial shire chapman echis suresh chao chats detached '
  + 'shuttle toothbrush speech shell sherman trichocephalus chicken bachelor chamaeleon brachinus pistache yorkshire champion '
  + 'ascochyta witch joachim archimedean rushen joshi michelle chang attachment chevron chevronr chrome switch chorus charset '
  + 'fibertech tashkent orgchart chat refresh cache fetch hash hatch such much each she ash concha'
).split(' '));

const CYR = /[\u0400-\u04FF]/g;
const LAT = /[A-Za-z]/g;
const count = (s, re) => (s.match(re) || []).length;
// Tasodifiy bitta-ikkita kirill harf (masalan, "еchish") matnni kirillga aylantirmaydi
const mostlyCyrillic = (s, share) => count(s, CYR) > count(s, LAT) * share;
// Kirill matn ichidagi lotin bo'lagi faqat aniq o'zbekcha bo'lsa o'giriladi (ilmiy nomlar, iqtiboslar saqlanadi)
const UZ_MARK = /[GgOo][‘’ʻ']|q(?!u)|[a-z](?:lar|larni|larning|ning|dagi|lik|likni|ish|ishi|ishni)\b/i;

const isEnglish = (seg) => {
  const hits = new Set();
  for (const w of seg.toLowerCase().match(/[a-z]+/g) || []) if (EN_HINTS.has(w)) hits.add(w);
  return hits.size >= 2 && !/[GgOo][‘ʻ]/.test(seg);
};

function convertWord(w) {
  const bare = w.replace(new RegExp(AP, 'g'), "'");
  if (SKIP.has(bare.toLowerCase())) return w;
  if (!bare.includes("'") && (FOREIGN.test(bare) || CAMEL.test(bare))) return w;
  return w
    .replace(RE_GO, (m, c) => ({ G: 'Ğ', g: 'ğ', O: 'Ö', o: 'ö' })[c])
    .replace(RE_G_END, (m, c) => (c === 'G' ? 'Ğ' : 'ğ'))
    .replace(/S[Hh]|sh/g, (m) => (m[0] === 'S' ? 'Ş' : 'ş'))
    .replace(/C[Hh]|ch/g, (m) => (m[0] === 'C' ? 'Ç' : 'ç'));
}

const convertPlain = (s, inCyrillic) => s
  .split(/([\n|;«»“”"()[\]]|\.\s)/)
  .map((seg) => {
    if (isEnglish(seg) || mostlyCyrillic(seg, 1)) return seg;
    if (inCyrillic && !UZ_MARK.test(seg)) return seg;
    return seg.replace(WORD, convertWord);
  })
  .join('');

/** Matnni yangi alifboga o'giradi. Kirill harflar o'zgarmaydi */
export function toNewLatin(text) {
  if (typeof text !== 'string' || !NEEDS.test(text)) return text;
  const inCyrillic = mostlyCyrillic(text.replace(PROTECT, ' '), 0.1);
  let out = '';
  let last = 0;
  for (const m of text.matchAll(PROTECT)) {
    out += convertPlain(text.slice(last, m.index), inCyrillic) + m[0];
    last = m.index + m[0].length;
  }
  return out + convertPlain(text.slice(last), inCyrillic);
}

// Havola, rasm, belgi nomi va identifikator saqlanadigan kalitlar
const SKIP_KEYS = new Set(['href', 'src', 'url', 'icon', 'image', 'img', 'images', 'cover', 'logo', 'poster', 'photo', 'file',
  'slug', 'id', 'type', 'color', 'tag', 'youtube', 'link', 'path', 'email', 'phone', 'handle', 'contactUrl',
  'mapEmbed', 'allHref', 'code', 'short', 'key', 'variant', 'mode', 'search']);

const looksCode = (s) => !/\s/.test(s) && (/[/_=@:#]/.test(s) || /^[a-z0-9.-]+$/.test(s) && /[.-]/.test(s));

/** JSON qiymatlari ichidagi matnlarni o'giradi (kalitlar va havolalar o'zgarmaydi) */
export function toNewLatinDeep(value, key = '') {
  if (Array.isArray(value)) return value.map((v) => toNewLatinDeep(v, key));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, SKIP_KEYS.has(k) ? v : toNewLatinDeep(v, k)]));
  }
  if (typeof value !== 'string' || looksCode(value)) return value;
  return toNewLatin(value);
}

/** Qidiruv va solishtirish uchun: kichik harfli matnda eski yozuvni yangisiga keltiradi */
export const foldNewLatin = (s) => s
  .replace(/g['‘’ʻʼ`´]/g, 'ğ')
  .replace(/o['‘’ʻʼ`´]/g, 'ö')
  .replace(/sh/g, 'ş')
  .replace(/ch/g, 'ç');

/** Ovoz sintezi kabi eski yozuvni tushunadigan joylar uchun: yangi harflarni eski ko'rinishga qaytaradi */
export const toOldLatin = (s) => s
  .replace(/Ş(?=[A-ZĞÖŞÇ])/g, 'SH').replace(/Ç(?=[A-ZĞÖŞÇ])/g, 'CH')
  .replace(/Ş/g, 'Sh').replace(/ş/g, 'sh').replace(/Ç/g, 'Ch').replace(/ç/g, 'ch')
  .replace(/Ğ/g, 'Gʻ').replace(/ğ/g, 'gʻ').replace(/Ö/g, 'Oʻ').replace(/ö/g, 'oʻ');
