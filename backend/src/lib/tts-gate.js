// Ovozli o'qish keshi va cheklovi. Hech narsaga bog'liq emas.

export class TtsBusyError extends Error {}

/**
 * make(key) — audio Buffer beradigan Promise. Kesh baytda cheklangan: hujumchi turli matnlar bilan xotirani to'ldira olmaydi.
 * Bir vaqtda maxActive tadan ko'p tashqi ulanish ochilmaydi; oshsa TtsBusyError (sayt brauzer ovoziga o'tadi).
 */
export function createAudioGate({ make, maxBytes, maxActive }) {
  const entries = new Map(); // key → { job, size }. Map tartibi: eng eskisi birinchi
  let bytes = 0;
  let active = 0;

  const evict = () => {
    for (const [key, entry] of entries) {
      if (bytes <= maxBytes) break;
      if (entry.size) {
        entries.delete(key);
        bytes -= entry.size;
      }
    }
  };

  return {
    has: (key) => entries.has(key),
    stats: () => ({ bytes, active, items: entries.size }),
    get(key) {
      const hit = entries.get(key);
      if (hit) {
        entries.delete(key);
        entries.set(key, hit);
        return hit.job;
      }
      if (active >= maxActive) throw new TtsBusyError('TTS band');
      active += 1;
      const entry = { size: 0, job: null };
      entry.job = Promise.resolve().then(() => make(key)).then(
        (audio) => {
          active -= 1;
          entry.size = audio.length;
          bytes += audio.length;
          evict();
          return audio;
        },
        (err) => {
          active -= 1;
          entries.delete(key);
          throw err;
        },
      );
      entries.set(key, entry);
      return entry.job;
    },
  };
}
