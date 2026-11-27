// Korrupsiya portali matnlari va sozlamalari (Kontent → Korrupsiya sahifasi).
// GET  — joriy qiymat va tarix (?revision=ID — tarixdagi nusxa)
// PUT  — saqlash: noma'lum kalitlar tashlanadi, standart matnga teng qiymat saqlanmaydi (standart yangilansa saytga o'tadi)
// Bu sozlama xabarlarga tegishli emas: muharrir ham tahrirlay oladi, korrupsiya xabarlari esa faqat Super administratorda.
import { contentChanged } from '@/lib/audit';
import { CORRUPTION_PAGE_KEY, DEFAULTS, FIELDS, LANGS, OPTIONS_DEFAULT } from '@/lib/corruption-page-defaults';
import { getDb } from '@/lib/db';
import { adminRoute, fail, isSafeUrl, readJson, str } from '@/lib/http';

const REV_SLUG = '__corruption_page';
const KEEP_REVISIONS = 30;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function normalizeValue(field, v) {
  if (field.type === 'list') {
    if (!Array.isArray(v)) return [];
    return v.map((x) => str(x, field.max)).filter(Boolean).slice(0, field.items);
  }
  if (field.type === 'pairs') {
    if (!Array.isArray(v)) return [];
    return v
      .filter((p) => Array.isArray(p))
      .map((p) => [str(p[0], 300), str(p[1], field.max)])
      .filter(([a, b]) => a && b)
      .slice(0, field.items);
  }
  return str(v, field.max);
}

/** { texts, options } — faqat ma'lum kalitlar, faqat standartdan farqli qiymatlar */
function normalize(input) {
  const texts = {};
  const errors = {};
  for (const f of FIELDS) {
    const entry = input?.texts?.[f.key];
    if (!entry || typeof entry !== 'object') continue;
    const out = {};
    for (const lang of LANGS) {
      const v = normalizeValue(f, entry[lang]);
      const empty = Array.isArray(v) ? !v.length : !v;
      if (!empty && !same(v, DEFAULTS[f.key]?.[lang])) out[lang] = v;
    }
    if (Object.keys(out).length) texts[f.key] = out;
  }
  const o = input?.options ?? {};
  const image = str(o.popupImage, 500) || OPTIONS_DEFAULT.popupImage;
  if (!isSafeUrl(image) || !/^(\/|https:\/\/)/.test(image)) errors.popupImage = true;
  const delay = Number(o.popupDelay);
  const options = {
    popupEnabled: o.popupEnabled !== false,
    popupDelay: Number.isFinite(delay) ? Math.min(30, Math.max(0, Math.round(delay * 10) / 10)) : OPTIONS_DEFAULT.popupDelay,
    popupImage: image,
    homeEnabled: o.homeEnabled !== false,
  };
  if (Object.keys(errors).length) fail(400, 'Rasm havolasi notöğri: / yoki https:// bilan boşlanişi kerak', errors);
  return { texts, options };
}

const current = () => {
  const row = getDb().prepare('SELECT value, updated_by, updated_at FROM settings WHERE key = ?').get(CORRUPTION_PAGE_KEY);
  return row ? { value: JSON.parse(row.value), updatedBy: row.updated_by, updatedAt: row.updated_at } : { value: null };
};

export const GET = adminRoute('content', async ({ req }) => {
  const db = getDb();
  const revisionId = Number(new URL(req.url).searchParams.get('revision'));
  if (revisionId) {
    const rev = db.prepare('SELECT data, created_by, created_at FROM page_revisions WHERE id = ? AND slug = ?').get(revisionId, REV_SLUG)
      ?? fail(404, 'Tarix yozuvi topilmadi');
    return { value: JSON.parse(rev.data), createdBy: rev.created_by, createdAt: rev.created_at };
  }
  return {
    ...current(),
    revisions: db.prepare('SELECT id, created_by, created_at FROM page_revisions WHERE slug = ? ORDER BY id DESC LIMIT ?').all(REV_SLUG, KEEP_REVISIONS),
  };
});

export const PUT = adminRoute('content', async ({ req, user }) => {
  const body = await readJson(req, 512 * 1024);
  const value = normalize(body.value);
  const db = getDb();
  const before = current().value;
  if (before && same(before, value)) return { ok: true, value, unchanged: true };
  db.transaction(() => {
    // Avvalgi holat tarixga: noto'g'ri saqlangan matnni qaytarish mumkin bo'lsin
    if (before) {
      db.prepare("INSERT INTO page_revisions (slug, status, data, created_by) VALUES (?, 'published', ?, ?)").run(REV_SLUG, JSON.stringify(before), user.name);
      db.prepare(`DELETE FROM page_revisions WHERE slug = ? AND id NOT IN
        (SELECT id FROM page_revisions WHERE slug = ? ORDER BY id DESC LIMIT ?)`).run(REV_SLUG, REV_SLUG, KEEP_REVISIONS);
    }
    db.prepare(`INSERT INTO settings (key, value, updated_by) VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = datetime('now')`)
      .run(CORRUPTION_PAGE_KEY, JSON.stringify(value), user.name);
  })();
  const changed = Object.keys(value.texts).length;
  contentChanged(user, 'update', 'settings', CORRUPTION_PAGE_KEY, `Korrupsiya sahifasi: ${changed} ta matn özgartirilgan${value.options.popupEnabled ? '' : ', oyna öçirilgan'}`);
  return { ok: true, value };
});
