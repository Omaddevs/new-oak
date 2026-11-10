// SQLite ulanishi va sxema. Baza birinchi so'rovda ochiladi (build vaqtida emas).
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { foldSearch } from './search-fold.js';
import { toNewLatin, toNewLatinDeep } from './alifbo.js';

export const STORAGE_DIR = process.env.STORAGE_DIR || path.join(process.cwd(), 'storage');
export const UPLOADS_DIR = path.join(STORAGE_DIR, 'uploads');

const MIGRATIONS = [
  `
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    phone TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin','editor','operator')),
    active INTEGER NOT NULL DEFAULT 1,
    is_demo INTEGER NOT NULL DEFAULT 0,
    last_login_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX sessions_user ON sessions(user_id);

  CREATE TABLE news (
    id INTEGER PRIMARY KEY,
    public_id TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK (type IN ('yangilik','elon')),
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '[]',
    date TEXT NOT NULL,
    image TEXT,
    images TEXT NOT NULL DEFAULT '[]',
    source_url TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX news_date ON news(date DESC, id DESC);

  CREATE TABLE press (
    id INTEGER PRIMARY KEY,
    list INTEGER NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
    date TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL,
    text TEXT NOT NULL DEFAULT '',
    href TEXT NOT NULL DEFAULT '',
    img TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX press_list ON press(list, position);

  CREATE TABLE media (
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL CHECK (kind IN ('video','audio')),
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    youtube TEXT,
    src TEXT,
    poster TEXT,
    duration TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE pages (
    slug TEXT PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
    data TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    updated_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE page_revisions (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL,
    status TEXT NOT NULL,
    data TEXT NOT NULL,
    created_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX page_revisions_slug ON page_revisions(slug, id DESC);

  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_by TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE appeals (
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL CHECK (kind IN ('contact','corruption')),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','done','rejected')),
    person_type TEXT,
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX appeals_kind ON appeals(kind, status, id DESC);

  CREATE TABLE files (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    stored TEXT NOT NULL UNIQUE,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    kind TEXT NOT NULL,
    created_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE audit (
    id INTEGER PRIMARY KEY,
    user_name TEXT,
    action TEXT NOT NULL,
    entity TEXT NOT NULL,
    entity_id TEXT,
    summary TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  INSERT INTO meta (key, value) VALUES ('content_version', '1');
  `,
  // oak.uz dan o'qilgan ma'lumotning oxirgi nusxasi: oak.uz ishlamay qolsa shundan beriladi
  `
  CREATE TABLE oak_snapshots (
    key TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    fetched_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  `,
  // Sahifa ko'rishlari: kun bo'yicha yig'ilgan son (kind: news | material | himoya)
  `
  CREATE TABLE views (
    kind TEXT NOT NULL,
    ref TEXT NOT NULL,
    day TEXT NOT NULL,
    n INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (kind, ref, day)
  );
  CREATE INDEX views_day ON views(day);
  `,
  // Kun davomida kim nimani ko'rgani (qayta hisoblamaslik uchun) va yangilik layklari.
  // visitor — tasodifiy anonim cookie identifikatori, shaxsiy ma'lumot emas
  `
  CREATE TABLE view_seen (
    day TEXT NOT NULL,
    kind TEXT NOT NULL,
    ref TEXT NOT NULL,
    visitor TEXT NOT NULL,
    PRIMARY KEY (day, kind, ref, visitor)
  ) WITHOUT ROWID;
  CREATE TABLE news_likes (
    news_id TEXT NOT NULL,
    visitor TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (news_id, visitor)
  ) WITHOUT ROWID;
  `,
  // Harakatsiz sessiyalarni yopish uchun
  `
  ALTER TABLE sessions ADD COLUMN last_seen_at TEXT;
  `,
  // Eski saytdan ko'chirilgan arxiv: endi asosiy manba shu baza. edited_at to'lgan yozuvni import o'zgartirmaydi
  `
  CREATE TABLE elonlar (
    id INTEGER PRIMARY KEY,
    list INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
    date TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL,
    person TEXT NOT NULL DEFAULT '',
    degree TEXT NOT NULL DEFAULT '',
    general_title TEXT NOT NULL DEFAULT '',
    fields TEXT NOT NULL DEFAULT '[]',
    card_fields TEXT,
    sections TEXT NOT NULL DEFAULT '[]',
    attachments TEXT NOT NULL DEFAULT '[]',
    search TEXT NOT NULL DEFAULT '',
    edited_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX elonlar_list ON elonlar(list, status, date DESC, id DESC);

  CREATE TABLE materials (
    id INTEGER PRIMARY KEY,
    list INTEGER,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
    date TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL,
    blocks TEXT NOT NULL DEFAULT '[]',
    edited_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX materials_list ON materials(list, date DESC, id DESC);

  CREATE TABLE registers (
    kind TEXT NOT NULL,
    n INTEGER NOT NULL,
    columns TEXT NOT NULL,
    PRIMARY KEY (kind, n)
  );
  CREATE TABLE register_rows (
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL,
    n INTEGER NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    cells TEXT NOT NULL,
    search TEXT NOT NULL DEFAULT '',
    import_key TEXT,
    edited_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (kind, n, import_key)
  );
  CREATE INDEX register_rows_order ON register_rows(kind, n, position, id);

  CREATE TABLE oak_files (
    rel TEXT PRIMARY KEY,
    size INTEGER NOT NULL,
    type TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE import_tombstones (
    entity TEXT NOT NULL,
    ref TEXT NOT NULL,
    deleted_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (entity, ref)
  ) WITHOUT ROWID;

  CREATE TABLE mirror_log (
    key TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    note TEXT,
    at TEXT NOT NULL DEFAULT (datetime('now'))
  ) WITHOUT ROWID;
  `,

  // Muhim so'rov cheklovlari (qayta ishga tushganda nollanmasin), ishonchli qurilmalar, zaif parolni almashtirish talabi
  `
  CREATE TABLE rate_limits (
    key TEXT PRIMARY KEY,
    n INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  ) WITHOUT ROWID;

  CREATE TABLE login_devices (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  ) WITHOUT ROWID;

  ALTER TABLE users ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0;
  `,

  // Ikki bosqichli tasdiq: kalit shifrlangan, zaxira kodlardan faqat xesh
  `
  ALTER TABLE users ADD COLUMN totp_secret TEXT;
  ALTER TABLE users ADD COLUMN totp_enabled INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE users ADD COLUMN totp_last_step INTEGER NOT NULL DEFAULT 0;

  CREATE TABLE recovery_codes (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    PRIMARY KEY (user_id, code_hash)
  ) WITHOUT ROWID;
  `,

  // Butun arxiv bo'yicha qidiruv: lotin va kirill bir xil, oddiy LIKE butun serverni soniyalab to'xtatadi
  (db) => {
    for (const table of ['elonlar', 'register_rows']) {
      const update = db.prepare(`UPDATE ${table} SET search = ? WHERE id = ?`);
      for (const r of db.prepare(`SELECT id, search FROM ${table}`).all()) update.run(foldSearch(r.search), r.id);
    }
    db.exec(`
      CREATE VIRTUAL TABLE elonlar_fts USING fts5(search, content='elonlar', content_rowid='id', tokenize="unicode61 remove_diacritics 0", prefix='2 3 4');
      CREATE TRIGGER elonlar_fts_insert AFTER INSERT ON elonlar BEGIN
        INSERT INTO elonlar_fts (rowid, search) VALUES (new.id, new.search);
      END;
      CREATE TRIGGER elonlar_fts_delete AFTER DELETE ON elonlar BEGIN
        INSERT INTO elonlar_fts (elonlar_fts, rowid, search) VALUES ('delete', old.id, old.search);
      END;
      CREATE TRIGGER elonlar_fts_update AFTER UPDATE OF search ON elonlar BEGIN
        INSERT INTO elonlar_fts (elonlar_fts, rowid, search) VALUES ('delete', old.id, old.search);
        INSERT INTO elonlar_fts (rowid, search) VALUES (new.id, new.search);
      END;
      INSERT INTO elonlar_fts (elonlar_fts) VALUES ('rebuild');
    `);
  },

  // Reestrga ko'p qator qo'shish: noto'g'ri yuklangan to'plamni butunligicha qaytarish uchun
  `
  ALTER TABLE register_rows ADD COLUMN batch TEXT;
  CREATE INDEX register_rows_batch ON register_rows(batch) WHERE batch IS NOT NULL;
  `,

  // Ro'yxat va hisoblagichlar katta matnli qatorlarni o'qimasin
  `
  DROP INDEX elonlar_list;
  CREATE INDEX elonlar_list ON elonlar(list, status, date DESC, id DESC, degree);
  CREATE INDEX elonlar_degree ON elonlar(list, status, degree);
  `,

  // Telegram botlar: token shifrlangan, takrorlanmasligi uchun xeshi alohida. Har bir botning o'z adminlari
  `
  CREATE TABLE telegram_bots (
    id INTEGER PRIMARY KEY,
    token_sealed TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    token_hint TEXT NOT NULL,
    bot_user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    name TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    features TEXT NOT NULL DEFAULT '{}',
    last_error TEXT,
    last_seen_at TEXT,
    created_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE telegram_admins (
    bot_id INTEGER NOT NULL REFERENCES telegram_bots(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (bot_id, chat_id)
  ) WITHOUT ROWID;
  `,

  // Yangi o'zbek lotin alifbosi (Ğ, Ö, Ş, Ç): sayt kontenti o'giriladi. Kirill matn, havolalar va search ustunlari o'zgarmaydi
  (db) => {
    const convert = (v) => {
      if (typeof v !== 'string' || !v) return v;
      if (/^[[{]/.test(v)) {
        try { return JSON.stringify(toNewLatinDeep(JSON.parse(v))); } catch { /* oddiy matn */ }
      }
      return toNewLatin(v);
    };
    const COLUMNS = {
      pages: ['data'],
      settings: ['value'],
      news: ['title', 'excerpt', 'body'],
      press: ['title', 'text'],
      media: ['title'],
      materials: ['title', 'blocks'],
      elonlar: ['title', 'person', 'general_title', 'fields', 'card_fields', 'sections', 'attachments'],
      registers: ['columns'],
      register_rows: ['cells'],
    };
    for (const [table, cols] of Object.entries(COLUMNS)) {
      const update = db.prepare(`UPDATE ${table} SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE rowid = ?`);
      for (const row of db.prepare(`SELECT rowid AS _r, ${cols.join(', ')} FROM ${table}`).all()) {
        const next = cols.map((c) => convert(row[c]));
        if (next.some((v, i) => v !== row[cols[i]])) update.run(...next, row._r);
      }
    }
    db.prepare("UPDATE meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'content_version'").run();
  },

  // Admin himoya e'lonlari: "tahrirlangan" hisobi har bir katta qatorni o'qimasin (indekssiz ~0,6 s),
  // holat filtrisiz ro'yxat esa 32 ming raqamni har safar qayta saralamasin
  `
  CREATE INDEX elonlar_edited ON elonlar(list) WHERE edited_at IS NOT NULL;
  CREATE INDEX elonlar_admin ON elonlar(list, date DESC, id DESC, degree);
  `,

  // So'rovnoma (eski oak.uz'dagi "Saytga baho bering"): bitta tashrif buyuruvchi — bitta ovoz, keyin o'zgartirishi mumkin.
  // visitor — anonim cookie identifikatori (news_likes kabi), shaxsiy ma'lumot saqlanmaydi
  `
  CREATE TABLE poll_votes (
    visitor TEXT PRIMARY KEY,
    choice TEXT NOT NULL CHECK (choice IN ('alo','yaxshi','qoniqarli','qoniqarsiz')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  ) WITHOUT ROWID;
  `,

  // Yangiliklarga e-mail obuna. SMTP paroli TOTP_KEY bilan shifrlanadi (Telegram tokeni kabi).
  // settings jadvaliga yozilmaydi: u /api/public/site orqali hammaga ochiq
  `
  CREATE TABLE mail_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    host TEXT NOT NULL DEFAULT '',
    port INTEGER NOT NULL DEFAULT 465,
    security TEXT NOT NULL DEFAULT 'ssl' CHECK (security IN ('ssl','starttls','none')),
    username TEXT NOT NULL DEFAULT '',
    pass_sealed TEXT,
    from_name TEXT NOT NULL DEFAULT '',
    from_email TEXT NOT NULL DEFAULT '',
    enabled INTEGER NOT NULL DEFAULT 0,
    auto_send INTEGER NOT NULL DEFAULT 1,
    per_minute INTEGER NOT NULL DEFAULT 30,
    auto_since TEXT,
    last_error TEXT,
    verified_at TEXT,
    updated_by TEXT,
    updated_at TEXT
  );
  INSERT INTO mail_config (id) VALUES (1);
  CREATE TABLE subscribers (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','unsubscribed')),
    token TEXT NOT NULL UNIQUE,
    lang TEXT NOT NULL DEFAULT 'uz',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    confirm_sent_at TEXT,
    confirmed_at TEXT,
    unsubscribed_at TEXT
  );
  CREATE INDEX subscribers_status ON subscribers(status, created_at DESC);
  CREATE TABLE mail_campaigns (
    id INTEGER PRIMARY KEY,
    subject TEXT NOT NULL,
    items TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'sending' CHECK (status IN ('sending','done','stopped')),
    total INTEGER NOT NULL DEFAULT 0,
    sent INTEGER NOT NULL DEFAULT 0,
    failed INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    auto INTEGER NOT NULL DEFAULT 0,
    created_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    finished_at TEXT
  );
  CREATE TABLE newsletter_sent (
    news_id INTEGER PRIMARY KEY,
    campaign_id INTEGER NOT NULL REFERENCES mail_campaigns(id) ON DELETE CASCADE
  ) WITHOUT ROWID;
  CREATE TABLE mail_queue (
    campaign_id INTEGER NOT NULL REFERENCES mail_campaigns(id) ON DELETE CASCADE,
    subscriber_id INTEGER NOT NULL REFERENCES subscribers(id) ON DELETE CASCADE,
    attempts INTEGER NOT NULL DEFAULT 0,
    next_at INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (campaign_id, subscriber_id)
  ) WITHOUT ROWID;
  CREATE INDEX mail_queue_next ON mail_queue(next_at);
  `,

  // Chat-botdagi "Adminga yozish": yangi murojaat turi va biriktirilgan fayl (JSON: name, stored, mime, size).
  // SQLite CHECK cheklovini o'zgartirib bo'lmaydi — jadval qayta yaratiladi
  `
  CREATE TABLE appeals_v2 (
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL CHECK (kind IN ('contact','corruption','chat')),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','done','rejected')),
    person_type TEXT,
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    attachment TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  INSERT INTO appeals_v2 (id, kind, status, person_type, name, address, phone, email, subject, message, note, created_at, updated_at)
    SELECT id, kind, status, person_type, name, address, phone, email, subject, message, note, created_at, updated_at FROM appeals;
  DROP TABLE appeals;
  ALTER TABLE appeals_v2 RENAME TO appeals;
  CREATE INDEX appeals_kind ON appeals(kind, status, id DESC);
  `,
];

function migrate(db) {
  const version = db.pragma('user_version', { simple: true });
  for (let i = version; i < MIGRATIONS.length; i += 1) {
    db.transaction(() => {
      if (typeof MIGRATIONS[i] === 'function') MIGRATIONS[i](db);
      else db.exec(MIGRATIONS[i]);
      db.pragma(`user_version = ${i + 1}`);
    })();
  }
}

export function getDb() {
  if (!globalThis.__oakDb) {
    // Bazada murojaatchilarning shaxsiy ma'lumotlari bor: faqat server foydalanuvchisi o'qiy oladi
    fs.mkdirSync(UPLOADS_DIR, { recursive: true, mode: 0o700 });
    fs.chmodSync(STORAGE_DIR, 0o700);
    const dbFile = path.join(STORAGE_DIR, 'oak.db');
    const db = new Database(dbFile);
    fs.chmodSync(dbFile, 0o600);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    db.pragma('busy_timeout = 5000');
    db.pragma('secure_delete = ON'); // O'chirilgan murojaat matni fayl ichida qolmasin
    globalThis.__oakDb = db;
  }
  // `next dev` ulanishni saqlab qoladi: yangi migratsiya serverni qayta ishga tushirmasdan ham qo'llanadi
  if (globalThis.__oakDbSchema !== MIGRATIONS.length) {
    migrate(globalThis.__oakDb);
    globalThis.__oakDbSchema = MIGRATIONS.length;
  }
  return globalThis.__oakDb;
}

/** Sayt kontenti o'zgarganda chaqiriladi: /api/public/site ETag'i shu raqamdan */
export function bumpContentVersion() {
  getDb().prepare("UPDATE meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'content_version'").run();
}

export const contentVersion = () =>
  getDb().prepare("SELECT value FROM meta WHERE key = 'content_version'").get().value;
