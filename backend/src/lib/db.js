// SQLite ulanishi va sxema. Baza birinchi so'rovda ochiladi (build vaqtida emas).
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { foldSearch } from './search-fold.js';
import { toNewLatin, toNewLatinDeep } from './alifbo.js';
import { GENESIS, chainHash, hashTrackingCode, newRef, newTrackingCode, seal } from './corruption-crypto.js';

export const STORAGE_DIR = process.env.STORAGE_DIR || path.join(process.cwd(), 'storage');
export const UPLOADS_DIR = path.join(STORAGE_DIR, 'uploads');
// Korrupsiya xabarlariga biriktirilgan dalillar: faqat shifrlangan holda, ochiq /uploads dan alohida
export const CORRUPTION_DIR = path.join(STORAGE_DIR, 'corruption');
// Ekspert arizalariga biriktirilgan hujjatlar (diplom, CV, foto): shifrlangan, faqat panel orqali
export const EXPERTS_DIR = path.join(STORAGE_DIR, 'experts');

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

  // Super administrator roli: korrupsiya xabarlarini faqat u ko'radi. CHECK cheklovini o'zgartirish uchun jadval qayta yaratiladi.
  // Tashqi kalitlar vaqtincha o'chiriladi, aks holda DROP TABLE sessiyalar va 2FA kodlarini ham o'chirib yuboradi
  {
    foreignKeysOff: true,
    sql: `
    CREATE TABLE users_v2 (
      id INTEGER PRIMARY KEY,
      phone TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('superadmin','admin','editor','operator')),
      active INTEGER NOT NULL DEFAULT 1,
      is_demo INTEGER NOT NULL DEFAULT 0,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      must_change_password INTEGER NOT NULL DEFAULT 0,
      totp_secret TEXT,
      totp_enabled INTEGER NOT NULL DEFAULT 0,
      totp_last_step INTEGER NOT NULL DEFAULT 0
    );
    INSERT INTO users_v2 (id, phone, name, password_hash, role, active, is_demo, last_login_at, created_at, updated_at, must_change_password, totp_secret, totp_enabled, totp_last_step)
      SELECT id, phone, name, password_hash, role, active, is_demo, last_login_at, created_at, updated_at, must_change_password, totp_secret, totp_enabled, totp_last_step FROM users;
    DROP TABLE users;
    ALTER TABLE users_v2 RENAME TO users;
    `,
  },

  // Korrupsiya haqida xabarlar: mazmun shifrlangan (corruption-crypto.js), o'chirib bo'lmaydi, har bir amal zanjirli jurnalda.
  // Triggerlar baza darajasida himoya qiladi: panel, API yoki qo'lda yozilgan SQL ham xabarni o'chira olmaydi
  (db) => {
    db.exec(`
    CREATE TABLE corruption_reports (
      id INTEGER PRIMARY KEY,
      ref TEXT NOT NULL UNIQUE,
      track_hash TEXT NOT NULL,
      anonymous INTEGER NOT NULL,
      category TEXT NOT NULL,
      subject_role TEXT NOT NULL,
      leadership TEXT NOT NULL DEFAULT 'no' CHECK (leadership IN ('no','leadership','chair')),
      sealed TEXT NOT NULL,
      file_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','review','investigation','referred','closed','rejected')),
      source TEXT NOT NULL DEFAULT 'web',
      unread INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX corruption_reports_list ON corruption_reports(status, id DESC);

    CREATE TABLE corruption_files (
      id INTEGER PRIMARY KEY,
      report_id INTEGER NOT NULL REFERENCES corruption_reports(id),
      stored TEXT NOT NULL UNIQUE,
      sealed_name TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INTEGER NOT NULL,
      sha256 TEXT NOT NULL,
      cleaned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX corruption_files_report ON corruption_files(report_id);

    CREATE TABLE corruption_events (
      id INTEGER PRIMARY KEY,
      report_id INTEGER NOT NULL REFERENCES corruption_reports(id),
      kind TEXT NOT NULL,
      actor TEXT,
      user_id INTEGER,
      public INTEGER NOT NULL DEFAULT 0,
      data TEXT,
      prev_hash TEXT NOT NULL,
      hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX corruption_events_report ON corruption_events(report_id, id);

    CREATE TRIGGER corruption_reports_no_delete BEFORE DELETE ON corruption_reports
      BEGIN SELECT RAISE(ABORT, 'Korrupsiya xabarini öçirib bölmaydi'); END;
    CREATE TRIGGER corruption_reports_immutable BEFORE UPDATE OF id, ref, track_hash, anonymous, category, subject_role, leadership, sealed, file_count, source, created_at ON corruption_reports
      BEGIN SELECT RAISE(ABORT, 'Korrupsiya xabari mazmunini özgartirib bölmaydi'); END;
    CREATE TRIGGER corruption_files_no_delete BEFORE DELETE ON corruption_files
      BEGIN SELECT RAISE(ABORT, 'Dalil faylini öçirib bölmaydi'); END;
    CREATE TRIGGER corruption_files_no_update BEFORE UPDATE ON corruption_files
      BEGIN SELECT RAISE(ABORT, 'Dalil faylini özgartirib bölmaydi'); END;
    CREATE TRIGGER corruption_events_no_delete BEFORE DELETE ON corruption_events
      BEGIN SELECT RAISE(ABORT, 'Jurnal yozuvini öçirib bölmaydi'); END;
    CREATE TRIGGER corruption_events_no_update BEFORE UPDATE ON corruption_events
      BEGIN SELECT RAISE(ABORT, 'Jurnal yozuvini özgartirib bölmaydi'); END;

    ALTER TABLE sessions ADD COLUMN corruption_until TEXT;
    `);

    // Eski oddiy formadan kelgan korrupsiya murojaatlari yangi himoyalangan joyga ko'chiriladi
    // va umumiy "Murojaatlar" bo'limidan (operatorlar ko'radigan) olib tashlanadi
    const legacy = db.prepare("SELECT * FROM appeals WHERE kind = 'corruption' ORDER BY id").all();
    const STATUS_MAP = { new: 'new', in_progress: 'review', done: 'closed', rejected: 'rejected' };
    const insert = db.prepare(`INSERT INTO corruption_reports (ref, track_hash, anonymous, category, subject_role, leadership, sealed, status, source, created_at, updated_at)
      VALUES (?, ?, 0, 'other', 'unknown', 'no', ?, ?, 'legacy', ?, ?)`);
    const event = db.prepare(`INSERT INTO corruption_events (report_id, kind, actor, user_id, public, data, prev_hash, hash, created_at)
      VALUES (?, 'legacy', 'Tizim', NULL, 0, ?, ?, ?, ?)`);
    for (const a of legacy) {
      let ref = newRef(Number(String(a.created_at).slice(0, 4)) || undefined);
      while (db.prepare('SELECT 1 FROM corruption_reports WHERE ref = ?').get(ref)) ref = newRef();
      const body = {
        name: a.name, phone: a.phone, email: a.email, address: a.address, personType: a.person_type,
        description: a.message, organization: '', person: '', date: '', amount: '', currency: '',
      };
      // Eski formada kuzatuv kodi berilmagan: tasodifiy qiymat, uni hech kim bilmaydi
      const { lastInsertRowid: id } = insert.run(ref, hashTrackingCode(ref, newTrackingCode()), seal(body, `report:${ref}`), STATUS_MAP[a.status] ?? 'new', a.created_at, a.updated_at);
      const data = seal({ appealId: a.id, note: a.note || '' }, `event:${id}`);
      const e = { report_id: Number(id), kind: 'legacy', actor: 'Tizim', user_id: null, public: 0, data, created_at: a.created_at };
      event.run(id, data, GENESIS, chainHash(GENESIS, e), a.created_at);
    }
    db.prepare("DELETE FROM appeals WHERE kind = 'corruption'").run();
  },

  // Ilmiy ekspertlar milliy reyestri: "Ekspert bo'lish uchun ariza". Ro'yxat ustunlari ochiq (qidiruv va saralash uchun),
  // butun anketa data (JSON) da, pasport ma'lumoti shifrlangan. Fayllar ochiq /uploads dan alohida, shifrlangan holda
  (db) => {
    db.exec(`
    CREATE TABLE expert_applications (
      id INTEGER PRIMARY KEY,
      ref TEXT NOT NULL UNIQUE,
      track_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','review','revision','approved','rejected')),
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE,
      field TEXT NOT NULL DEFAULT '',
      degree TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL DEFAULT '',
      eval_level TEXT NOT NULL DEFAULT '',
      data TEXT NOT NULL,
      passport_sealed TEXT,
      search TEXT NOT NULL DEFAULT '',
      unread INTEGER NOT NULL DEFAULT 1,
      public_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX expert_applications_list ON expert_applications(status, id DESC);
    CREATE INDEX expert_applications_phone ON expert_applications(phone);
    CREATE INDEX expert_applications_email ON expert_applications(email);

    CREATE TABLE expert_files (
      id INTEGER PRIMARY KEY,
      application_id INTEGER NOT NULL REFERENCES expert_applications(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      slot TEXT NOT NULL DEFAULT '',
      stored TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX expert_files_app ON expert_files(application_id);

    CREATE TABLE expert_events (
      id INTEGER PRIMARY KEY,
      application_id INTEGER NOT NULL REFERENCES expert_applications(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      actor TEXT,
      user_id INTEGER,
      status TEXT,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX expert_events_app ON expert_events(application_id, id);
    `);

    // Yuqori menyu: "Oliy attestatsiya komissiyasi" guruhining oxiriga yangi sahifa (admin o'zgartirgan menyu saqlanadi)
    const row = db.prepare("SELECT value FROM settings WHERE key = 'nav'").get();
    if (!row) return;
    let nav;
    try { nav = JSON.parse(row.value); } catch { return; }
    const item = { title: 'Ekspert böliş uçun ariza', href: '/ekspert-bolish-uchun-ariza' };
    const group = Array.isArray(nav) && (nav.find((g) => g.children?.some((c) => c.href === '/bosh-ish-orinlari'))
      ?? nav.find((g) => /^oliy attestatsiya komissiyasi$/i.test(String(g.title).trim())));
    if (!group?.children || group.children.some((c) => c.href === item.href)) return;
    group.children.push(item);
    db.prepare("UPDATE settings SET value = ?, updated_at = datetime('now') WHERE key = 'nav'").run(JSON.stringify(nav));
    db.prepare("UPDATE meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'content_version'").run();
  },

  // Ekspert arizasi: e-mail tasdiqlash kodlari (kod faqat HMAC ko'rinishida, 10 daqiqa amal qiladi)
  `CREATE TABLE expert_email_codes (
    email TEXT PRIMARY KEY COLLATE NOCASE,
    code_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    sent_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0
  );`,
];

function migrate(db) {
  const version = db.pragma('user_version', { simple: true });
  for (let i = version; i < MIGRATIONS.length; i += 1) {
    const m = MIGRATIONS[i];
    // PRAGMA foreign_keys tranzaksiya ichida o'zgarmaydi: undan oldin o'chiriladi (SQLite'ning jadvalni qayta yaratish tartibi)
    if (m.foreignKeysOff) db.pragma('foreign_keys = OFF');
    try {
      db.transaction(() => {
        if (typeof m === 'function') m(db);
        else db.exec(m.sql ?? m);
        if (m.foreignKeysOff && db.pragma('foreign_key_check').length) throw new Error(`Migratsiya ${i + 1}: tashqi kalitlar buzildi`);
        db.pragma(`user_version = ${i + 1}`);
      })();
    } finally {
      if (m.foreignKeysOff) db.pragma('foreign_keys = ON');
    }
  }
}

export function getDb() {
  if (!globalThis.__oakDb) {
    // Bazada murojaatchilarning shaxsiy ma'lumotlari bor: faqat server foydalanuvchisi o'qiy oladi
    fs.mkdirSync(UPLOADS_DIR, { recursive: true, mode: 0o700 });
    fs.mkdirSync(CORRUPTION_DIR, { recursive: true, mode: 0o700 });
    fs.mkdirSync(EXPERTS_DIR, { recursive: true, mode: 0o700 });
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
