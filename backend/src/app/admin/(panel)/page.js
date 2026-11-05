import Link from 'next/link';
import { Icon } from '@/components/ui';
import { DotGroups, DotProgress, Donut, Legend, LineChart, MirrorBars, SegmentBars, StackedBars } from '@/components/DashCharts';
import { assetUrl } from '@/lib/format';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { gscConfigured, loadSearchStats } from '@/lib/gsc';
import { readSnapshot } from '@/lib/oak-snapshots';
import { can } from '@/lib/roles';
import { tashkentDay } from '@/lib/views';
import '../../dashboard.css';

export const metadata = { title: 'Boshqaruv paneli' };
export const dynamic = 'force-dynamic';

const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'];
const WEEKDAYS = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
const TZ = "'+5 hours'";
const DAY = 86400000;

// Ko'rishlar turlari: yangiliklar (news.type bo'yicha ikkiga bo'linadi), himoya e'lonlari, materiallar
const CATS = [
  { id: 'yangilik', label: 'Yangiliklar', tone: 'blue' },
  { id: 'elon', label: 'E’lonlar', tone: 'navy' },
  { id: 'himoya', label: 'Himoya e’lonlari', tone: 'green' },
  { id: 'material', label: 'Materiallar', tone: 'orange' },
];
const CAT_SQL = "CASE WHEN v.kind = 'news' THEN COALESCE(n.type, 'yangilik') ELSE v.kind END";

const addDays = (iso, k) => new Date(Date.parse(iso) + k * DAY).toISOString().slice(0, 10);
const monthKey = (iso) => iso.slice(0, 7);
const addMonths = (key, k) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7);
};
const monthLabel = (key) => MONTHS[Number(key.slice(5)) - 1];
const sum = (a) => a.reduce((s, v) => s + v, 0);
const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const pct1 = (v) => `${(v * 100).toFixed(1).replace('.', ',')}%`;

function Trend({ cur, prev, suffix }) {
  if (!prev) return <span className="f-trend"><em className="is-flat">{cur ? 'yangi' : '0%'}</em> {suffix}</span>;
  const p = ((cur - prev) / prev) * 100;
  const tone = p > 0 ? 'is-up' : p < 0 ? 'is-down' : 'is-flat';
  return <span className="f-trend"><em className={tone}>{p > 0 ? '+' : ''}{p.toFixed(1).replace('.', ',')}%</em> {suffix}</span>;
}

function Card({ icon, tone = 'blue', title, href, className = '', children }) {
  return (
    <section className={`f-card ${className}`}>
      <header className="f-card__head">
        <span className={`f-ic t-bg-${tone}`}><Icon name={icon} /></span>
        <h2>{title}</h2>
        {href && <Link href={href} className="f-card__go" aria-label={`${title}: batafsil`}><Icon name="right" /></Link>}
      </header>
      <div className="f-card__body">{children}</div>
    </section>
  );
}

function Big({ value, unit, trend }) {
  return (
    <div className="f-big">
      <b>{unit && <small>{unit} </small>}{value}</b>
      {trend}
    </div>
  );
}

/** Search Console ulanmagan yoki xato: karta shu holatni ko'rsatadi */
function GscState({ error }) {
  return (
    <div className="f-gsc">
      <Icon name={error ? 'alert' : 'globe'} />
      {error ? (
        <p><b>Google ma’lumotini olib bo‘lmadi.</b> {error}</p>
      ) : (
        <p><b>Google Search Console ulanmagan.</b> Qidiruvdagi ko‘rsatilish va so‘rovlar uchun backend sozlamasiga <code>GSC_SITE_URL</code> va <code>GSC_CREDENTIALS</code> qo‘shing.</p>
      )}
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const db = getDb();
  const showContent = can(user, 'content');
  const showAppeals = can(user, 'appeals');
  const today = tashkentDay();
  const month = monthKey(today);

  /* ---------- Ko'rishlar ---------- */
  let views = null;
  if (showContent) {
    const byCat = (from, to) => {
      const rows = db.prepare(`SELECT ${CAT_SQL} k, SUM(v.n) c FROM views v LEFT JOIN news n ON v.kind = 'news' AND n.public_id = v.ref
        WHERE v.day >= ? AND v.day <= ? GROUP BY k`).all(from, to);
      return CATS.map((c) => rows.find((r) => r.k === c.id)?.c ?? 0);
    };
    const week = byCat(addDays(today, -6), today);
    const prevWeek = byCat(addDays(today, -13), addDays(today, -7));
    const months = Array.from({ length: 6 }, (_, i) => addMonths(month, i - 5));
    const monthly = months.map((m) => ({ label: monthLabel(m), parts: byCat(`${m}-01`, `${m}-31`) }));

    const top = db.prepare(`SELECT v.kind, v.ref, ${CAT_SQL} k, SUM(v.n) c FROM views v LEFT JOIN news n ON v.kind = 'news' AND n.public_id = v.ref
      WHERE v.day >= ? GROUP BY v.kind, v.ref ORDER BY c DESC LIMIT 5`).all(addDays(today, -27)).map((r) => {
      const news = r.kind === 'news' ? db.prepare('SELECT id, title, image FROM news WHERE public_id = ?').get(r.ref) : null;
      const snap = r.kind === 'material' ? readSnapshot(`material:${r.ref}`) : null;
      return {
        ...r,
        title: news?.title ?? snap?.title ?? (r.kind === 'himoya' ? `Himoya e’loni №${r.ref}` : `Material №${r.ref}`),
        image: news?.image ?? null,
        href: news ? `/admin/yangiliklar/${news.id}` : null,
        cat: CATS.find((c) => c.id === r.k) ?? CATS[3],
      };
    });

    views = {
      week, prevWeek, monthly, top,
      monthTotal: sum(monthly.at(-1).parts),
      prevMonthTotal: sum(monthly.at(-2).parts),
      drafts: db.prepare("SELECT COUNT(*) c FROM news WHERE status = 'draft'").get().c,
    };
  }

  /* ---------- Murojaatlar ---------- */
  let appeals = null;
  if (showAppeals) {
    const months = Array.from({ length: 12 }, (_, i) => addMonths(month, i - 11));
    const count = (col, where) => new Map(db.prepare(`SELECT strftime('%Y-%m', ${col}, ${TZ}) m, COUNT(*) c FROM appeals
      WHERE ${col} >= ? ${where} GROUP BY m`).all(`${months[0]}-01`).map((r) => [r.m, r.c]));
    const came = count('created_at', '');
    const closed = count('updated_at', "AND status IN ('done','rejected')");
    appeals = {
      columns: months.map((m) => ({ label: monthLabel(m), up: came.get(m) ?? 0, down: closed.get(m) ?? 0 })),
      labels: [0, 3, 6, 9, 11].map((i) => ({ index: i, text: monthLabel(months[i]) })),
      pending: db.prepare("SELECT COUNT(*) c FROM appeals WHERE status IN ('new','in_progress')").get().c,
      month: came.get(month) ?? 0,
      prevMonth: came.get(addMonths(month, -1)) ?? 0,
    };
  }

  /* ---------- Google qidiruvi ---------- */
  let search = null;
  let searchError = null;
  if (showContent && gscConfigured()) {
    try {
      search = await loadSearchStats();
    } catch (e) {
      searchError = String(e.message || e).slice(0, 200);
    }
  }
  const last7 = search ? search.daily.slice(-7) : [];
  const prev7 = search ? search.daily.slice(-14, -7) : [];
  const clicks7 = sum(last7.map((d) => d.clicks));
  const donutParts = search ? (() => {
    const top = [...search.queries].sort((a, b) => b.clicks - a.clicks).slice(0, 4);
    const rest = search.totals.clicks - sum(top.map((q) => q.clicks));
    const tones = ['blue', 'green', 'pink', 'orange'];
    return [...top.map((q, i) => ({ label: q.query, value: q.clicks, tone: tones[i] })), ...(rest > 0 ? [{ label: 'Boshqa so‘rovlar', value: rest, tone: 'gray' }] : [])];
  })() : [];

  /* ---------- Diqqat talab qiladi ---------- */
  const insights = [
    views?.top[0] && { icon: 'eye', title: `Eng ko‘p ko‘rilgan: ${fmt(views.top[0].c)} marta`, text: views.top[0].title, href: views.top[0].href },
    appeals?.pending && { icon: 'appeals', title: `${appeals.pending} ta murojaat javob kutmoqda`, text: 'Murojaatlarni ko‘rib chiqing', href: '/admin/murojaatlar?status=new' },
    search?.queries[0] && { icon: 'search', title: 'Google’da eng ko‘p qidirilgan', text: `«${search.queries[0].query}» — ${fmt(search.queries[0].clicks)} ta bosish`, href: null },
    views?.drafts && { icon: 'draft', title: `${views.drafts} ta qoralama`, text: 'E’lon qilinmagan yangiliklar', href: '/admin/yangiliklar' },
  ].filter(Boolean);

  const updated = new Date(Date.now() + 5 * 3600000).toISOString().slice(11, 16);

  return (
    <div className="f-wrap">
      <header className="f-head">
        <div>
          <h1>Xush kelibsiz, {user.name}</h1>
          <p>Sayt statistikasi · yangilangan: bugun, {updated}</p>
        </div>
        {showContent && <Link href="/admin/yangiliklar/yangi" className="a-btn"><Icon name="plus" />Yangilik qo‘shish</Link>}
      </header>

      {showContent && (
        <div className="f-row f-row--3">
          <Card icon="eye" tone="blue" title="Ko‘rishlar (7 kun)">
            <Big value={fmt(sum(views.week))} trend={<Trend cur={sum(views.week)} prev={sum(views.prevWeek)} suffix="o‘tgan haftaga nisbatan" />} />
            <SegmentBars segments={CATS.map((c, i) => ({ ...c, value: views.week[i], unit: ' ta' }))} />
          </Card>

          <Card icon="globe" tone="green" title="Google’da ko‘rsatildi (28 kun)">
            {search ? (
              <>
                <Big value={fmt(search.totals.impressions)} trend={<Trend cur={search.totals.impressions} prev={search.previous.impressions} suffix="oldingi 28 kunga nisbatan" />} />
                {search.topDaily.length > 0
                  ? <DotGroups groups={search.topDaily.map((q, i) => ({ label: q.query, value: q.impressions, series: q.series, tone: ['blue', 'pink', 'green'][i] }))} />
                  : <p className="f-empty">Bu davrda so‘rovlar yo‘q</p>}
              </>
            ) : <GscState error={searchError} />}
          </Card>

          <Card icon="search" tone="pink" title="Google’dan kirishlar (7 kun)">
            {search ? (
              <>
                <Big value={fmt(clicks7)} trend={<Trend cur={clicks7} prev={sum(prev7.map((d) => d.clicks))} suffix="o‘tgan haftaga nisbatan" />} />
                <LineChart points={last7.map((d) => ({ label: WEEKDAYS[new Date(d.date).getUTCDay()], value: d.clicks }))} />
              </>
            ) : <GscState error={searchError} />}
          </Card>
        </div>
      )}

      <div className="f-row f-row--mid">
        {appeals && (
          <Card icon="appeals" tone="orange" title="Murojaatlar" href="/admin/murojaatlar">
            <Big value={fmt(appeals.month)} trend={<Trend cur={appeals.month} prev={appeals.prevMonth} suffix="o‘tgan oyga nisbatan" />} />
            {appeals.columns.some((c) => c.up || c.down) ? (
              <>
                <MirrorBars columns={appeals.columns} labels={appeals.labels} upTone="blue" />
                <Legend items={[{ label: 'Kelgan', tone: 'blue' }, { label: 'Yopilgan', tone: 'gray' }]} />
              </>
            ) : <p className="f-empty">So‘nggi 12 oyda murojaat kelib tushmagan</p>}
            <div className="f-actions">
              {showContent && <Link href="/admin/yangiliklar/yangi" className="f-act f-act--dark"><Icon name="plus" />Yangilik qo‘shish</Link>}
              <Link href="/admin/murojaatlar?status=new" className="f-act"><Icon name="appeals" />Yangi murojaatlar{appeals.pending ? ` (${appeals.pending})` : ''}</Link>
              {showContent && <Link href="/admin/sahifalar" className="f-act"><Icon name="pages" />Sahifalar</Link>}
              <Link href="/admin/jurnal" className="f-act"><Icon name="audit" />Jurnal</Link>
            </div>
          </Card>
        )}

        {views && (
          <Card icon="chart" tone="blue" title="Ko‘rishlar dinamikasi (6 oy)" className="f-card--wide">
            <div className="f-flowhead">
              <Big value={fmt(views.monthTotal)} trend={<Trend cur={views.monthTotal} prev={views.prevMonthTotal} suffix="o‘tgan oyga nisbatan" />} />
              <Legend items={CATS} />
            </div>
            <StackedBars columns={views.monthly} series={CATS} />
          </Card>
        )}

        <section className="f-card f-insight">
          <div className="f-insight__orb" aria-hidden="true"><img src="/site-assets/logo.png" alt="" /></div>
          <h2>Diqqat talab qiladi</h2>
          {insights.length ? (
            <ul>
              {insights.map((t) => {
                const inner = (
                  <>
                    <span className="f-insight__ic"><Icon name={t.icon} /></span>
                    <span><b>{t.title}</b><small className="a-clamp">{t.text}</small></span>
                  </>
                );
                return <li key={t.title}>{t.href ? <Link href={t.href}>{inner}</Link> : <div>{inner}</div>}</li>;
              })}
            </ul>
          ) : <p className="f-insight__empty">Hozircha e’tibor talab qiladigan narsa yo‘q</p>}
        </section>
      </div>

      {showContent && (
        <div className="f-row f-row--3">
          <Card icon="eye" tone="blue" title="Eng ko‘p ko‘rilganlar (28 kun)">
            {views.top.length ? (
              <ul className="f-top">
                {views.top.map((t) => {
                  const inner = (
                    <>
                      {t.image ? <img src={assetUrl(t.image)} alt="" loading="lazy" className="f-top__img" /> : <span className={`f-top__img t-bg-${t.cat.tone}`}><Icon name={t.kind === 'news' ? 'news' : 'file'} /></span>}
                      <span className="f-top__main"><b className="a-clamp">{t.title}</b><small>{t.cat.label}</small></span>
                      <span className="f-top__n">{fmt(t.c)}</span>
                    </>
                  );
                  return <li key={`${t.kind}:${t.ref}`}>{t.href ? <Link href={t.href}>{inner}</Link> : <div>{inner}</div>}</li>;
                })}
              </ul>
            ) : <p className="f-empty">Ko‘rishlar hali yozilmagan. Saytda yangilik yoki e’lon ochilganda shu yerda ko‘rinadi.</p>}
          </Card>

          <Card icon="search" tone="green" title="Qidiruv so‘rovlari">
            {search ? (donutParts.length ? (
              <div className="f-donut">
                <Donut parts={donutParts} center={fmt(search.totals.clicks)} caption="bosish" />
                <ul>
                  {donutParts.map((p) => <li key={p.label}><i className={`t-${p.tone}`} /><span className="a-clamp">{p.label}</span><b>{fmt(p.value)}</b></li>)}
                </ul>
              </div>
            ) : <p className="f-empty">Bu davrda bosishlar yo‘q</p>) : <GscState error={searchError} />}
          </Card>

          <Card icon="chart" tone="orange" title="So‘rovlar samaradorligi">
            {search ? (search.queries.length ? (
              <ul className="f-goals">
                {[...search.queries].sort((a, b) => b.impressions - a.impressions).slice(0, 3).map((q, i) => (
                  <li key={q.query}>
                    <span className={`f-goals__ic t-bg-${['green', 'blue', 'pink'][i]}`}><Icon name="search" /></span>
                    <div>
                      <p><b className="a-clamp">{q.query}</b><em>{pct1(q.ctr)}</em></p>
                      <small>O‘rtacha o‘rin: {q.position.toFixed(1).replace('.', ',')} · ko‘rsatildi {fmt(q.impressions)}, bosildi {fmt(q.clicks)}</small>
                      <DotProgress value={q.ctr} tone={['green', 'blue', 'pink'][i]} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="f-empty">Bu davrda so‘rovlar yo‘q</p>) : <GscState error={searchError} />}
          </Card>
        </div>
      )}
    </div>
  );
}
