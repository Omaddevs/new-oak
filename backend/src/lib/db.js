// SQLite ulanishi va sxema. Baza birinchi so'rovda ochiladi (build vaqtida emas).
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { foldSearch } from './search-fold.js';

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
