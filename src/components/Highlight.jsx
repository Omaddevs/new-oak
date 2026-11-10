import { foldMap, foldSearch } from '../i18n';

/**
 * Matnda qidirilgan bo'lakni <mark> bilan ajratadi. Yozuvdan qat'i nazar ishlaydi:
 * "toshkent" so'rovi "Тошкент" va "Toşkent" ichida ham topiladi.
 *   words — so'rovni so'zlarga bo'lib, har birini alohida belgilash
 */
export default function Highlight({ text, q, words = false }) {
  const str = String(text ?? '');
  const query = foldSearch(q ?? '');
  if (query.length < 2 || !str) return str;
  const { text: folded, idx } = foldMap(str);
  const needles = words ? [...new Set(query.split(' ').filter((w) => w.length > 1))] : [query];
  const marks = new Array(str.length).fill(false);
  for (const w of needles) {
    for (let i = folded.indexOf(w); i !== -1; i = folded.indexOf(w, i + 1)) {
      const from = idx[i];
      const to = i + w.length < idx.length ? idx[i + w.length] : str.length;
      for (let k = from; k < to; k += 1) marks[k] = true;
    }
  }
  if (!marks.includes(true)) return str;
  const out = [];
  let buf = '';
  let on = false;
  for (let i = 0; i < str.length; i += 1) {
    if (marks[i] !== on) {
      if (buf) out.push(on ? <mark key={i}>{buf}</mark> : buf);
      buf = '';
      on = marks[i];
    }
    buf += str[i];
  }
  if (buf) out.push(on ? <mark key="end">{buf}</mark> : buf);
  return out;
}
