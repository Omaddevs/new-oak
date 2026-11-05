import Link from 'next/link';
import { Icon, StatusBadge } from '@/components/ui';
import { fmtDate, fmtDateTime } from '@/lib/format';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { can } from '@/lib/roles';

export const metadata = { title: 'Boshqaruv paneli' };

const count = (sql, ...args) => getDb().prepare(sql).get(...args).c;

const KIND = { contact: 'Murojaat', corruption: 'Korrupsiya' };
const ACTION = { create: 'qo‘shdi', update: 'o‘zgartirdi', delete: 'o‘chirdi', restore: 'tikladi', export: 'yuklab oldi', login: 'kirdi', password: 'o‘zgartirdi' };
const ENTITY = { news: 'Yangilik', press: 'Matbuot', media: 'Mediateka', page: 'Sahifa', settings: 'Sozlama', appeal: 'Murojaat', file: 'Fayl', user: 'Foydalanuvchi', session: 'Kirish' };

function Tile({ href, icon, value, label, note }) {
  return (
    <Link href={href} className="a-tile">
      <span className="a-tile__ic"><Icon name={icon} /></span>
      <b>{value.toLocaleString('ru-RU')}</b>
      <span className="a-tile__label">{label}</span>
      {note && <small>{note}</small>}
    </Link>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const db = getDb();
  const showContent = can(user, 'content');
  const showAppeals = can(user, 'appeals');
  const showAudit = can(user, 'audit');

  const appeals = showAppeals ? {
    total: count('SELECT COUNT(*) c FROM appeals'),
    fresh: count("SELECT COUNT(*) c FROM appeals WHERE status = 'new'"),
    progress: count("SELECT COUNT(*) c FROM appeals WHERE status = 'in_progress'"),
    corruption: count("SELECT COUNT(*) c FROM appeals WHERE kind = 'corruption' AND status = 'new'"),
    latest: db.prepare('SELECT id, kind, name, subject, message, status, created_at FROM appeals ORDER BY id DESC LIMIT 6').all(),
  } : null;

  const content = showContent ? {
    news: count('SELECT COUNT(*) c FROM news'),
    drafts: count("SELECT COUNT(*) c FROM news WHERE status = 'draft'"),
    pages: count('SELECT COUNT(*) c FROM pages'),
    press: count('SELECT COUNT(*) c FROM press'),
    files: count('SELECT COUNT(*) c FROM files'),
    latest: db.prepare('SELECT id, title, type, status, date FROM news ORDER BY date DESC, id DESC LIMIT 6').all(),
  } : null;

  const log = showAudit ? db.prepare("SELECT * FROM audit WHERE action != 'login' ORDER BY id DESC LIMIT 8").all() : null;

  return (
    <>
      <header className="a-head">
        <div>
          <h1>Xush kelibsiz, {user.name}</h1>
          <p>Sayt holati va oxirgi o‘zgarishlar</p>
        </div>
        {showContent && (
          <div className="a-head__actions">
            <Link href="/admin/yangiliklar/yangi" className="a-btn"><Icon name="plus" />Yangilik qo‘shish</Link>
          </div>
        )}
      </header>

      <section className="a-tiles" aria-label="Asosiy ko‘rsatkichlar">
        {appeals && <Tile href="/admin/murojaatlar?status=new" icon="appeals" value={appeals.fresh} label="Yangi murojaatlar" note={appeals.corruption ? `${appeals.corruption} tasi korrupsiya bo‘yicha` : `Jami ${appeals.total} ta`} />}
        {appeals && <Tile href="/admin/murojaatlar?status=in_progress" icon="clock" value={appeals.progress} label="Ko‘rib chiqilmoqda" />}
        {content && <Tile href="/admin/yangiliklar" icon="news" value={content.news} label="Yangilik va e’lonlar" note={content.drafts ? `${content.drafts} ta qoralama` : undefined} />}
        {content && <Tile href="/admin/sahifalar" icon="pages" value={content.pages} label="Sahifalar" />}
        {content && <Tile href="/admin/matbuot" icon="press" value={content.press} label="Matbuot materiallari" />}
        {content && <Tile href="/admin/fayllar" icon="files" value={content.files} label="Yuklangan fayllar" />}
      </section>

      <div className="a-dash">
        {appeals && (
          <section className="a-card">
            <header className="a-card__head">
              <h2>So‘nggi murojaatlar</h2>
              <Link href="/admin/murojaatlar">Barchasi <Icon name="right" /></Link>
            </header>
            {appeals.latest.length ? (
              <ul className="a-rows">
                {appeals.latest.map((a) => (
                  <li key={a.id}>
                    <Link href={`/admin/murojaatlar?id=${a.id}`}>
                      <span className="a-rows__main">
                        <b>{a.name}</b>
                        <small>{KIND[a.kind]} · {a.subject || a.message.slice(0, 70)}</small>
                      </span>
                      <span className="a-rows__side">
                        <StatusBadge status={a.status} />
                        <small>{fmtDateTime(a.created_at)}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="a-card__empty">Hozircha murojaat kelib tushmagan</p>}
          </section>
        )}

        {content && (
          <section className="a-card">
            <header className="a-card__head">
              <h2>So‘nggi yangiliklar</h2>
              <Link href="/admin/yangiliklar">Barchasi <Icon name="right" /></Link>
            </header>
            <ul className="a-rows">
              {content.latest.map((n) => (
                <li key={n.id}>
                  <Link href={`/admin/yangiliklar/${n.id}`}>
                    <span className="a-rows__main">
                      <b className="a-clamp">{n.title}</b>
                      <small>{n.type === 'elon' ? 'E’lon' : 'Yangilik'} · {fmtDate(n.date)}</small>
                    </span>
                    {n.status === 'draft' && <span className="a-rows__side"><StatusBadge status="draft" /></span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {log && (
          <section className="a-card a-dash__wide">
            <header className="a-card__head">
              <h2>Oxirgi amallar</h2>
              <Link href="/admin/jurnal">Jurnal <Icon name="right" /></Link>
            </header>
            {log.length ? (
              <ul className="a-log">
                {log.map((l) => (
                  <li key={l.id}>
                    <span className="a-log__who"><b>{l.user_name ?? 'Tizim'}</b> {ACTION[l.action] ?? l.action}</span>
                    <span className="a-log__what">{ENTITY[l.entity] ?? l.entity}{l.summary ? `: ${l.summary}` : ''}</span>
                    <small>{fmtDateTime(l.created_at)}</small>
                  </li>
                ))}
              </ul>
            ) : <p className="a-card__empty">Hozircha amallar yo‘q</p>}
          </section>
        )}
      </div>
    </>
  );
}
