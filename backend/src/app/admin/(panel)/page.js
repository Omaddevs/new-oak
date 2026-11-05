import Link from 'next/link';
import { Icon, StatusBadge } from '@/components/ui';
import { DotBar, DotColumns, ForecastDots } from '@/components/DashCharts';
import { assetUrl, fmtDate, fmtDateTime } from '@/lib/format';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { can } from '@/lib/roles';
import '../../dashboard.css';

export const metadata = { title: 'Boshqaruv paneli' };

const KIND = { contact: 'Murojaat', corruption: 'Korrupsiya' };
const ACTION = { create: 'qo‘shdi', update: 'o‘zgartirdi', delete: 'o‘chirdi', restore: 'tikladi', export: 'yuklab oldi', login: 'kirdi', password: 'o‘zgartirdi' };
const ENTITY = { news: 'Yangilik', press: 'Matbuot', media: 'Mediateka', page: 'Sahifa', settings: 'Sozlama', appeal: 'Murojaat', file: 'Fayl', user: 'Foydalanuvchi', session: 'Kirish' };
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'];
const TZ_SHIFT = '+5 hours'; // Bazadagi vaqt UTC, panel Toshkent vaqtida

/* ---------- Sana yordamchilari (ISO "YYYY-MM-DD", Toshkent vaqti) ---------- */
const DAY = 86400000;
const tashkentNow = () => new Date(Date.now() + 5 * 3600000);
const isoOf = (d) => d.toISOString().slice(0, 10);
const addDays = (iso, n) => isoOf(new Date(Date.parse(iso) + n * DAY));
const mondayOf = (iso) => addDays(iso, -((new Date(iso).getUTCDay() + 6) % 7));
const monthKey = (iso) => iso.slice(0, 7);
const addMonths = (key, n) => {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};

/** [{ d: 'YYYY-MM-DD', c }] → so'nggi `days` kun bo'yicha massiv (bugun oxirida) */
const dailySeries = (rows, today, days) => {
  const map = new Map(rows.map((r) => [r.d, r.c]));
  return Array.from({ length: days }, (_, i) => map.get(addDays(today, i - days + 1)) ?? 0);
};
const sum = (a) => a.reduce((s, v) => s + v, 0);
const fmtNum = (n) => n.toLocaleString('ru-RU');

/** O'zgarish foizi: oldingi davr 0 bo'lsa foiz hisoblanmaydi */
function Trend({ cur, prev, suffix }) {
  if (!prev) {
    return (
      <p className="d-trend">
        <span className="is-flat">{cur ? `+${fmtNum(cur)}` : '0%'}</span> {suffix}
      </p>
    );
  }
  const pct = ((cur - prev) / prev) * 100;
  const tone = pct > 0 ? 'is-up' : pct < 0 ? 'is-down' : 'is-flat';
  return (
    <p className="d-trend">
      <span className={tone}>
        {pct !== 0 && <Icon name={pct > 0 ? 'caretUp' : 'caretDown'} />}
        {pct > 0 ? '+' : ''}{pct.toFixed(2).replace('.', ',')}%
      </span>{' '}
      {suffix}
    </p>
  );
}

function Kpi({ href, icon, tone, title, value, trend, series, chartLabel, note }) {
  return (
    <section className="d-card d-kpi">
      <header className="d-kpi__head">
        <span className={`d-chip d-chip--${tone}`}><Icon name={icon} /></span>
        <h2>{title}</h2>
        <Link href={href} className="d-kpi__go" aria-label={`${title}: batafsil`}><Icon name="arrowNE" /></Link>
      </header>
      <div className="d-kpi__body">
        <div>
          <b className="d-kpi__value">{fmtNum(value)}</b>
          {trend}
          {note && <small className="d-kpi__note">{note}</small>}
        </div>
        <DotColumns values={series} tone={tone} label={chartLabel} />
      </div>
    </section>
  );
}

/** Nashrlar faolligi: o'tgan davrlar + o'rtacha asosidagi prognoz */
function publishing(db, period, today) {
  const isWeek = period === 'hafta';
  const pastN = isWeek ? 16 : 12;
  const futureN = isWeek ? 6 : 4;

  const keys = isWeek
    ? Array.from({ length: pastN }, (_, i) => addDays(mondayOf(today), (i - pastN + 1) * 7))
    : Array.from({ length: pastN }, (_, i) => addMonths(monthKey(today), i - pastN + 1));
  const from = isWeek ? keys[0] : `${keys[0]}-01`;
  const dates = db.prepare("SELECT date FROM news WHERE status = 'published' AND date >= ? AND date <= ?").all(from, today).map((r) => r.date);
  const counts = new Map(keys.map((k) => [k, 0]));
  for (const d of dates) {
    const k = isWeek ? mondayOf(d) : monthKey(d);
    if (counts.has(k)) counts.set(k, counts.get(k) + 1);
  }
  const values = keys.map((k) => counts.get(k));

  // Joriy davr hali tugamagan: o'rtacha va prognoz faqat tugagan davrlardan
  const done = values.slice(0, -1);
  const average = Math.max(0.5, sum(done) / Math.max(1, done.length));
  const recent = done.slice(-3);
  const projection = Math.round(sum(recent) / Math.max(1, recent.length));
  const growth = ((projection - average) / average) * 100;

  const labelOf = (k, i) => {
    if (isWeek) return fmtDate(k).slice(0, 5);
    const [y, m] = k.split('-');
    return i === 0 ? `${MONTHS[m - 1]} ${y}` : MONTHS[m - 1];
  };
  const futureKeys = Array.from({ length: futureN }, (_, i) => (isWeek ? addDays(keys.at(-1), (i + 1) * 7) : addMonths(keys.at(-1), i + 1)));
  const columns = [
    ...keys.map((k, i) => ({ label: labelOf(k, i), value: values[i] })),
    ...futureKeys.map((k, i) => ({ label: labelOf(k, pastN + i), value: projection, future: true })),
  ];

  return {
    isWeek,
    columns,
    average,
    growth,
    current: values.at(-1),
    previous: values.at(-2),
    share: Math.round((values.at(-1) / average) * 100),
    labels: [
      { index: 0, text: columns[0].label },
      { index: pastN - 1, text: isWeek ? 'Shu hafta' : 'Shu oy', strong: true },
      { index: columns.length - 1, text: columns.at(-1).label },
    ],
    pastShare: (pastN / columns.length) * 100,
  };
}

const initials = (name) => String(name ?? '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

export default async function DashboardPage({ searchParams }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const db = getDb();
  const showContent = can(user, 'content');
  const showAppeals = can(user, 'appeals');
  const showAudit = can(user, 'audit');

  const now = tashkentNow();
  const today = isoOf(now);
  const updated = now.toISOString().slice(11, 16);
  const period = sp?.davr === 'hafta' ? 'hafta' : 'oy';

  let appeals = null;
  if (showAppeals) {
    const daily = (where) => db.prepare(`SELECT date(created_at, '${TZ_SHIFT}') d, COUNT(*) c FROM appeals
      WHERE date(created_at, '${TZ_SHIFT}') >= ? ${where} GROUP BY d`).all(addDays(today, -13));
    const all = dailySeries(daily(''), today, 14);
    const open = dailySeries(daily("AND status IN ('new','in_progress')"), today, 14);
    appeals = {
      all,
      open,
      pending: db.prepare("SELECT COUNT(*) c FROM appeals WHERE status IN ('new','in_progress')").get().c,
      corruption: db.prepare("SELECT COUNT(*) c FROM appeals WHERE kind = 'corruption' AND status = 'new'").get().c,
      latest: db.prepare('SELECT id, kind, name, subject, message, status, created_at FROM appeals ORDER BY id DESC LIMIT 6').all(),
    };
  }

  let content = null;
  if (showContent) {
    const rows = db.prepare("SELECT date d, COUNT(*) c FROM news WHERE status = 'published' AND date >= ? GROUP BY date").all(addDays(today, -20));
    const month = monthKey(today);
    const inMonth = (key) => db.prepare("SELECT COUNT(*) c FROM news WHERE status = 'published' AND substr(date, 1, 7) = ?").get(key).c;
    const count = (sql) => db.prepare(sql).get().c;
    content = {
      series: dailySeries(rows, today, 21),
      month: inMonth(month),
      prevMonth: inMonth(addMonths(month, -1)),
      drafts: count("SELECT COUNT(*) c FROM news WHERE status = 'draft'"),
      mix: [
        { href: '/admin/yangiliklar', icon: 'news', label: 'Yangilik va e’lonlar', value: count('SELECT COUNT(*) c FROM news') },
        { href: '/admin/matbuot', icon: 'press', label: 'Matbuot materiallari', value: count('SELECT COUNT(*) c FROM press') },
        { href: '/admin/sahifalar', icon: 'pages', label: 'Sahifalar', value: count('SELECT COUNT(*) c FROM pages') },
        { href: '/admin/mediateka', icon: 'media', label: 'Mediateka', value: count('SELECT COUNT(*) c FROM media') },
        { href: '/admin/fayllar', icon: 'files', label: 'Yuklangan fayllar', value: count('SELECT COUNT(*) c FROM files') },
      ],
      latest: db.prepare('SELECT id, public_id, title, type, status, date, image FROM news ORDER BY date DESC, id DESC LIMIT 6').all(),
      chart: publishing(db, period, today),
    };
  }

  const log = showAudit ? db.prepare("SELECT * FROM audit WHERE action != 'login' ORDER BY id DESC LIMIT 6").all() : null;

  const tabs = [
    content && { id: 'yangiliklar', label: 'So‘nggi yangiliklar', href: '/admin/yangiliklar' },
    appeals && { id: 'murojaatlar', label: 'So‘nggi murojaatlar', href: '/admin/murojaatlar' },
    log && { id: 'amallar', label: 'Oxirgi amallar', href: '/admin/jurnal' },
  ].filter(Boolean);
  const tab = tabs.find((t) => t.id === sp?.jadval) ?? tabs[0];
  const qs = (patch) => {
    const next = new URLSearchParams({ ...(period !== 'oy' ? { davr: period } : {}), ...(tab && tab !== tabs[0] ? { jadval: tab.id } : {}), ...patch });
    for (const [k, v] of [...next]) if (!v) next.delete(k);
    const s = next.toString();
    return s ? `/admin?${s}` : '/admin';
  };
  const mixMax = content ? Math.max(...content.mix.map((m) => m.value)) : 0;

  return (
    <div className="d-wrap">
      <header className="d-head">
        <div>
          <h1>Xush kelibsiz, {user.name}</h1>
          <p>Oxirgi yangilanish: bugun, {updated}</p>
        </div>
        {showContent && (
          <Link href="/admin/yangiliklar/yangi" className="a-btn"><Icon name="plus" />Yangilik qo‘shish</Link>
        )}
      </header>

      <div className="d-kpis">
        {appeals && (
          <Kpi
            href="/admin/murojaatlar" icon="appeals" tone="blue" title="Bu hafta murojaatlar"
            value={sum(appeals.all.slice(7))}
            trend={<Trend cur={sum(appeals.all.slice(7))} prev={sum(appeals.all.slice(0, 7))} suffix="o‘tgan haftaga nisbatan" />}
            series={appeals.all} chartLabel="So‘nggi 14 kundagi murojaatlar"
          />
        )}
        {appeals && (
          <Kpi
            href="/admin/murojaatlar?status=new" icon="progress" tone="orange" title="Kutilayotgan murojaatlar"
            value={appeals.pending}
            trend={<Trend cur={sum(appeals.open.slice(7))} prev={sum(appeals.open.slice(0, 7))} suffix="o‘tgan haftaga nisbatan" />}
            note={appeals.corruption ? `${appeals.corruption} tasi korrupsiya bo‘yicha` : null}
            series={appeals.open} chartLabel="So‘nggi 14 kunda kelib, hali yopilmagan murojaatlar"
          />
        )}
        {content && (
          <Kpi
            href="/admin/yangiliklar" icon="news" tone="green" title="Bu oy e’lon qilindi"
            value={content.month}
            trend={<Trend cur={content.month} prev={content.prevMonth} suffix="o‘tgan oyga nisbatan" />}
            note={content.drafts ? `${content.drafts} ta qoralama` : null}
            series={content.series} chartLabel="So‘nggi 21 kunda e’lon qilingan yangiliklar"
          />
        )}
      </div>

      {content && (
        <div className="d-grid">
          <section className="d-card d-forecast-card">
            <header className="d-fc__head">
              <h2>Nashrlar faolligi</h2>
              <div className="d-fc__tools">
                <span className="d-pill d-pill--soft">{content.chart.isWeek ? 'Shu hafta' : 'Shu oy'}: o‘rtachaning <b>{content.chart.share}%</b></span>
                <nav className="d-seg" aria-label="Davr">
                  <Link href={qs({ davr: 'hafta' })} scroll={false} className={content.chart.isWeek ? 'is-active' : ''} aria-current={content.chart.isWeek ? 'page' : undefined}>Hafta</Link>
                  <Link href={qs({ davr: '' })} scroll={false} className={!content.chart.isWeek ? 'is-active' : ''} aria-current={!content.chart.isWeek ? 'page' : undefined}>Oy</Link>
                </nav>
              </div>
            </header>
            <div className="d-fc__summary">
              <div>
                <b className="d-fc__value">{fmtNum(content.chart.current)}</b>
                <Trend cur={content.chart.current} prev={content.chart.previous} suffix={content.chart.isWeek ? 'o‘tgan haftaga nisbatan' : 'o‘tgan oyga nisbatan'} />
              </div>
              <ul className="d-legend">
                <li><i className="hi" />O‘rtachadan yuqori</li>
                <li><i className="mid" />O‘rtacha</li>
                <li><i className="lo" />Past</li>
                <li><i className="proj" />Prognoz</li>
              </ul>
            </div>
            <div className="d-fc__plot">
              <span className="d-pill d-fc__growth" style={{ left: `${content.chart.pastShare}%` }}>
                {content.chart.growth >= 0 ? '+' : ''}{content.chart.growth.toFixed(2).replace('.', ',')}% prognoz
              </span>
              <ForecastDots columns={content.chart.columns} average={content.chart.average} labels={content.chart.labels} sub={content.chart.isWeek ? 3 : 4} />
            </div>
            <p className="d-fc__foot">E’lon qilingan yangilik va e’lonlar soni. Prognoz — so‘nggi 3 ta tugagan davrning o‘rtachasi.</p>
          </section>

          <section className="d-card d-mix">
            <header className="d-mix__head">
              <span className="d-chip d-chip--blue"><Icon name="chart" /></span>
              <h2>Kontent tarkibi</h2>
            </header>
            <ul>
              {content.mix.map((m) => (
                <li key={m.href}>
                  <Link href={m.href}>
                    <span className="d-mix__label"><Icon name={m.icon} />{m.label}</span>
                    <b>{fmtNum(m.value)}</b>
                  </Link>
                  <DotBar value={m.value} max={mixMax} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {tab && (
        <section className="d-card d-table-card">
          <header className="d-tc__head">
            <nav className="d-tabs" aria-label="Jadval">
              {tabs.map((t) => (
                <Link key={t.id} href={qs({ jadval: t === tabs[0] ? '' : t.id })} scroll={false}
                  className={t === tab ? 'is-active' : ''} aria-current={t === tab ? 'page' : undefined}>
                  {t.label}
                </Link>
              ))}
            </nav>
            <Link href={tab.href} className="d-tc__all">Barchasi <Icon name="right" /></Link>
          </header>

          {tab.id === 'yangiliklar' && (
            <div className="d-table__scroll">
              <table className="d-table">
                <thead><tr><th>ID</th><th>Sarlavha</th><th>Turi</th><th>Sana</th><th>Holat</th></tr></thead>
                <tbody>
                  {content.latest.map((n) => (
                    <tr key={n.id}>
                      <td className="d-table__id">#{n.public_id}</td>
                      <td>
                        <Link href={`/admin/yangiliklar/${n.id}`} className="d-table__item">
                          {n.image
                            ? <img src={assetUrl(n.image)} alt="" loading="lazy" className="d-thumb" />
                            : <span className="d-thumb d-thumb--empty"><Icon name="news" /></span>}
                          <span className="a-clamp">{n.title}</span>
                        </Link>
                      </td>
                      <td>{n.type === 'elon' ? 'E’lon' : 'Yangilik'}</td>
                      <td className="d-table__nowrap">{fmtDate(n.date)}</td>
                      <td><StatusBadge status={n.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab.id === 'murojaatlar' && (appeals.latest.length ? (
            <div className="d-table__scroll">
              <table className="d-table">
                <thead><tr><th>ID</th><th>Kimdan</th><th>Mavzu</th><th>Turi</th><th>Vaqt</th><th>Holat</th></tr></thead>
                <tbody>
                  {appeals.latest.map((a) => (
                    <tr key={a.id}>
                      <td className="d-table__id">#{String(a.id).padStart(5, '0')}</td>
                      <td>
                        <Link href={`/admin/murojaatlar?id=${a.id}`} className="d-table__item">
                          <span className="d-avatar" aria-hidden="true">{initials(a.name)}</span>{a.name}
                        </Link>
                      </td>
                      <td><span className="a-clamp">{a.subject || a.message.slice(0, 90)}</span></td>
                      <td>{KIND[a.kind]}</td>
                      <td className="d-table__nowrap">{fmtDateTime(a.created_at)}</td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="a-card__empty">Hozircha murojaat kelib tushmagan</p>)}

          {tab.id === 'amallar' && (log.length ? (
            <div className="d-table__scroll">
              <table className="d-table">
                <thead><tr><th>Foydalanuvchi</th><th>Amal</th><th>Obyekt</th><th>Vaqt</th></tr></thead>
                <tbody>
                  {log.map((l) => (
                    <tr key={l.id}>
                      <td><span className="d-table__item"><span className="d-avatar" aria-hidden="true">{initials(l.user_name ?? 'Tizim')}</span>{l.user_name ?? 'Tizim'}</span></td>
                      <td>{ACTION[l.action] ?? l.action}</td>
                      <td><span className="a-clamp">{ENTITY[l.entity] ?? l.entity}{l.summary ? `: ${l.summary}` : ''}</span></td>
                      <td className="d-table__nowrap">{fmtDateTime(l.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="a-card__empty">Hozircha amallar yo‘q</p>)}
        </section>
      )}
    </div>
  );
}
