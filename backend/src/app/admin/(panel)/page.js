import Link from 'next/link';
import { Icon } from '@/components/ui';
import { DotGroups, DotProgress, Donut, LineChart, MirrorBars, SegmentBars, Trend } from '@/components/DashCharts';
import ViewsFlow from '@/components/ViewsFlow';
import { demoStats } from '@/lib/dashboard-demo';
import { assetUrl, fmtDate } from '@/lib/format';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { gscConfigured, loadSearchStats } from '@/lib/gsc';
import { readSnapshot } from '@/lib/oak-snapshots';
import { can } from '@/lib/roles';
import { tashkentDay } from '@/lib/views';
import '../../dashboard.css';

export const metadata = { title: 'Boshqaruv paneli' };
export const dynamic = 'force-dynamic';

const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
const MONTHS_FULL = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
const WEEKDAYS = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
const DAY = 86400000;
const CONSOLE_URL = 'https://search.google.com/search-console';

// Ko'rishlar turlari. Materiallar yangiliklar bilan bitta guruhda
const CATS = [
  { id: 'yangilik', label: 'Yangilik va materiallar' },
  { id: 'elon', label: 'E’lonlar' },
  { id: 'himoya', label: 'Himoya e’lonlari' },
];
const SEG_TONES = ['blue', 'ink', 'green'];
const STACK_TONES = ['blue', 'pink', 'green'];
const CAT_SQL = "CASE WHEN v.kind = 'news' THEN COALESCE(n.type, 'yangilik') WHEN v.kind = 'material' THEN 'yangilik' ELSE v.kind END";

const addDays = (iso, k) => new Date(Date.parse(iso) + k * DAY).toISOString().slice(0, 10);
const addMonths = (key, k) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7);
};
const monthLabel = (key) => MONTHS[Number(key.slice(5)) - 1];
const sum = (a) => a.reduce((s, v) => s + v, 0);
const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const pct1 = (v) => `${Math.round(v * 100)}%`;

/** Grafik davrlari: 14 kun, 8 hafta (dushanbadan), 6 oy. Oxirgi ustun — joriy davr */
function flowPeriods(today, monthKeys) {
  const short = (iso) => fmtDate(iso).slice(0, 5);
  const monday = addDays(today, -((new Date(today).getUTCDay() + 6) % 7));
  return {
    kun: Array.from({ length: 14 }, (_, i) => {
      const d = addDays(today, i - 13);
      return { label: short(d), title: fmtDate(d), from: d, to: d };
    }),
    hafta: Array.from({ length: 8 }, (_, i) => {
      const from = addDays(monday, (i - 7) * 7);
      const to = addDays(from, 6);
      return { label: short(from), title: `${short(from)} – ${short(to)}`, from, to };
    }),
    oy: monthKeys.map((m) => ({ label: monthLabel(m), title: `${MONTHS_FULL[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`, from: `${m}-01`, to: `${m}-31` })),
  };
}

function realViews(db, today, monthKeys) {
  const byCat = (from, to) => {
    const rows = db.prepare(`SELECT ${CAT_SQL} k, SUM(v.n) c FROM views v LEFT JOIN news n ON v.kind = 'news' AND n.public_id = v.ref
      WHERE v.day >= ? AND v.day <= ? GROUP BY k`).all(from, to);
    return CATS.map((c) => rows.find((r) => r.k === c.id)?.c ?? 0);
  };
  const top = db.prepare(`SELECT v.kind, v.ref, SUM(v.n) c FROM views v WHERE v.day >= ?
    GROUP BY v.kind, v.ref ORDER BY c DESC LIMIT 3`).all(addDays(today, -27)).map((r) => {
    const news = r.kind === 'news' ? db.prepare('SELECT id, title, image, type, date FROM news WHERE public_id = ?').get(r.ref) : null;
    const snap = r.kind === 'material' ? readSnapshot(`material:${r.ref}`) : null;
    return {
      key: `${r.kind}:${r.ref}`,
      title: news?.title ?? snap?.title ?? (r.kind === 'himoya' ? `Himoya e’loni №${r.ref}` : `Material №${r.ref}`),
      image: news?.image ?? null,
      href: news ? `/admin/yangiliklar/${news.id}` : null,
      category: news ? (news.type === 'elon' ? 'E’lon' : 'Yangilik') : r.kind === 'himoya' ? 'Himoya' : 'Material',
      date: news?.date ?? null,
      count: r.c,
      news: Boolean(news),
    };
  });
  return {
    week: byCat(addDays(today, -6), today),
    prevWeek: byCat(addDays(today, -13), addDays(today, -7)),
    // Standart: oxirgi tugagan davr. Joriy davr hali to'lmagan
    flow: Object.fromEntries(Object.entries(flowPeriods(today, monthKeys)).map(([id, cols]) => [id, {
      columns: cols.map(({ label, title, from, to }) => ({ label, title, parts: byCat(from, to) })),
      initial: cols.length - 2,
    }])),
    top,
  };
}

function realAppeals(db, today, monthKeys) {
  const weeksN = 26;
  const start = addDays(today, -(weeksN * 7 - 1));
  const bucket = (col, where) => {
    const out = Array(weeksN).fill(0);
    for (const r of db.prepare(`SELECT date(${col}, '+5 hours') d, COUNT(*) c FROM appeals WHERE date(${col}, '+5 hours') >= ? ${where} GROUP BY d`).all(start)) {
      const i = Math.floor((Date.parse(r.d) - Date.parse(start)) / (7 * DAY));
      if (i >= 0 && i < weeksN) out[i] += r.c;
    }
    return out;
  };
  const came = bucket('created_at', '');
  const closed = bucket('updated_at', "AND status IN ('done','rejected')");
  const inMonth = (key) => db.prepare("SELECT COUNT(*) c FROM appeals WHERE strftime('%Y-%m', created_at, '+5 hours') = ?").get(key).c;
  const month = monthKeys.at(-1);
  return {
    columns: came.map((up, i) => ({ label: fmtDate(addDays(start, i * 7)), up, down: closed[i] })),
    labels: [0, 5, 10, 15, 20, 25].map((index) => ({ index, text: monthLabel(addDays(start, index * 7).slice(0, 7)) })),
    month: inMonth(month),
    prevMonth: inMonth(addMonths(month, -1)),
    pending: db.prepare("SELECT COUNT(*) c FROM appeals WHERE status IN ('new','in_progress')").get().c,
  };
}

/** Haqiqiy ma'lumotdan eng muhim bitta xulosa */
function realInsight(views, appeals, search) {
  if (appeals?.pending) return { icon: 'appeals', title: `${appeals.pending} ta murojaat kutmoqda`, text: 'Javob berilmagan murojaatlarni ko‘rib chiqing.', href: '/admin/murojaatlar?status=new' };
  if (views?.top[0]) return { icon: 'eye', title: `Eng ko‘p ko‘rilgan: ${fmt(views.top[0].count)} marta`, text: views.top[0].title, href: views.top[0].href };
  if (search?.queries[0]) return { icon: 'search', title: 'Google’da eng ko‘p qidirilgan', text: `«${search.queries[0].query}»`, href: null };
  return null;
}

function Card({ icon, tone = 'blue', title, href, className = '', children }) {
  return (
    <section className={`f-card ${className}`}>
      <header className="f-card__head">
        <span className={`f-ic t-text-${tone}`}><Icon name={icon} /></span>
        <h2>{title}</h2>
        {href && <Link href={href} className="f-card__go" aria-label={`${title}: batafsil`}><Icon name="right" /></Link>}
      </header>
      <div className="f-card__body">{children}</div>
    </section>
  );
}

const Big = ({ value, trend }) => <div className="f-big"><b>{value}</b>{trend}</div>;

function GscState({ error }) {
  return (
    <div className="f-gsc">
      <Icon name={error ? 'alert' : 'globe'} />
      {error
        ? <p><b>Google ma’lumotini olib bo‘lmadi.</b> {error}</p>
        : <p><b>Google Search Console ulanmagan.</b> Backend sozlamasiga <code>GSC_SITE_URL</code> va <code>GSC_CREDENTIALS</code> qo‘shing.</p>}
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const db = getDb();
  const showContent = can(user, 'content');
  const showAppeals = can(user, 'appeals');
  const today = tashkentDay();
  const month = today.slice(0, 7);
  const monthKeys = Array.from({ length: 6 }, (_, i) => addMonths(month, i - 5));

  // Demo akkaunt namunaviy raqamlarni ko'radi; haqiqiy foydalanuvchi — faqat haqiqiy ma'lumotni
  const demoEnv = process.env.DASHBOARD_DEMO;
  const isDemo = demoEnv === '0' ? false : demoEnv === '1' || Boolean(user.isDemo);

  let stats;
  if (isDemo) {
    const latestNews = db.prepare("SELECT id, title, type, date, image FROM news WHERE status = 'published' AND image IS NOT NULL AND image != '' ORDER BY date DESC, id DESC LIMIT 3").all();
    stats = demoStats({ monthKeys, monthLabel, latestNews, today, periods: flowPeriods(today, monthKeys) });
  } else {
    const views = showContent ? realViews(db, today, monthKeys) : null;
    const appeals = showAppeals ? realAppeals(db, today, monthKeys) : null;
    let search = null;
    let searchError = null;
    if (showContent && gscConfigured()) {
      try {
        search = await loadSearchStats();
      } catch (e) {
        searchError = String(e.message || e).slice(0, 200);
      }
    }
    stats = { demo: false, views, appeals, search, searchError, insight: realInsight(views, appeals, search) };
  }
  const { views, appeals, search, searchError, insight } = stats;

  const last7 = search ? search.daily.slice(-7) : [];
  const prev7 = search ? search.daily.slice(-14, -7) : [];
  const clicks7 = sum(last7.map((d) => d.clicks));
  const donutParts = search ? (() => {
    const top = [...search.queries].sort((a, b) => b.clicks - a.clicks).slice(0, 4);
    const rest = search.totals.clicks - sum(top.map((q) => q.clicks));
    const tones = ['violet', 'blue', 'green', 'yellow'];
    return [...top.map((q, i) => ({ label: q.query, value: q.clicks, tone: tones[i] })), ...(rest > 0 ? [{ label: 'Boshqalar', value: rest, tone: 'gray' }] : [])];
  })() : [];
  const goals = search ? [...search.queries].sort((a, b) => b.clicks - a.clicks).slice(0, 3) : [];
  const updated = new Date(Date.now() + 5 * 3600000).toISOString().slice(11, 16);

  return (
    <div className="f-wrap">
      <header className="f-head">
        <div>
          <h1>Xush kelibsiz, {user.name}</h1>
          <p>Sayt statistikasi · yangilangan: bugun, {updated}</p>
        </div>
        <div className="f-head__side">
          {stats.demo && <span className="f-demo" title="Bu raqamlar namuna, haqiqiy statistika emas"><Icon name="info" />Demo ma’lumotlar</span>}
          {showContent && <Link href="/admin/yangiliklar/yangi" className="a-btn"><Icon name="plus" />Yangilik qo‘shish</Link>}
        </div>
      </header>

      {views && (
        <div className="f-row f-row--3">
          <Card icon="eye" tone="blue" title="Ko‘rishlar (7 kun)" href="/admin/yangiliklar">
            <Big value={fmt(sum(views.week))} trend={<Trend cur={sum(views.week)} prev={sum(views.prevWeek)} suffix="o‘tgan haftaga nisbatan" />} />
            <SegmentBars segments={CATS.map((c, i) => ({ ...c, tone: SEG_TONES[i], value: views.week[i], tip: i === 1 }))} />
          </Card>

          <Card icon="globe" tone="green" title="Google’da ko‘rsatildi (28 kun)" href={CONSOLE_URL}>
            {search ? (
              <>
                <Big value={fmt(search.totals.impressions)} trend={<Trend cur={search.totals.impressions} prev={search.previous.impressions} suffix="oldingi 28 kunga nisbatan" />} />
                {search.topDaily.length > 0
                  ? <DotGroups groups={search.topDaily.map((q, i) => ({ label: q.query, value: q.impressions, series: q.series, tone: ['blue', 'pink', 'green'][i] }))} />
                  : <p className="f-empty">Bu davrda so‘rovlar yo‘q</p>}
              </>
            ) : <GscState error={searchError} />}
          </Card>

          <Card icon="search" tone="pink" title="Google’dan kirishlar (7 kun)" href={CONSOLE_URL}>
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
            {appeals.columns.some((c) => c.up || c.down)
              ? <MirrorBars columns={appeals.columns} labels={appeals.labels} />
              : <p className="f-empty">Hozircha murojaat kelib tushmagan</p>}
            <div className="f-actions">
              {showContent && <Link href="/admin/yangiliklar/yangi" className="f-act f-act--dark"><Icon name="plus" />Yangilik qo‘shish</Link>}
              <Link href="/admin/murojaatlar?status=new" className="f-act f-act--line"><Icon name="appeals" />Murojaatlar</Link>
              {showContent && <Link href="/admin/sahifalar" className="f-act"><Icon name="pages" />Sahifalar</Link>}
              <Link href="/admin/jurnal" className="f-act"><Icon name="audit" />Jurnal</Link>
            </div>
          </Card>
        )}

        {views && (
          <Card icon="chart" tone="violet" title="Ko‘rishlar dinamikasi" className="f-card--wide">
            <ViewsFlow flow={views.flow} series={CATS.map((c, i) => ({ ...c, tone: STACK_TONES[i] }))} />
          </Card>
        )}

        <section className="f-ai">
          <div className="f-ai__orb" aria-hidden="true"><span /><span /></div>
          {insight ? (
            <div className="f-ai__note">
              <span className="f-ai__ic"><Icon name={insight.icon} /></span>
              <div>
                <b>{insight.title}</b>
                <p className="a-clamp">{insight.text}</p>
                {insight.href && <Link href={insight.href}>Batafsil <Icon name="right" /></Link>}
              </div>
            </div>
          ) : (
            <div className="f-ai__note"><div><b>Hammasi joyida</b><p>Hozircha e’tibor talab qiladigan narsa yo‘q.</p></div></div>
          )}
          {showContent && (
            <form action="/admin/yangiliklar" className="f-ai__ask" role="search">
              <input type="search" name="q" placeholder="Yangiliklardan izlash…" aria-label="Yangiliklardan izlash" />
              <button type="submit" aria-label="Izlash"><Icon name="send" /></button>
            </form>
          )}
        </section>
      </div>

      {views && (
        <div className="f-row f-row--3">
          <Card icon="eye" tone="pink" title="Eng ko‘p ko‘rilganlar" href="/admin/yangiliklar">
            {views.top.length ? (
              <ul className="f-tx">
                {views.top.map((t) => {
                  const inner = (
                    <>
                      {t.image
                        ? <img src={assetUrl(t.image)} alt="" width={40} height={40} loading="lazy" className="f-tx__img" />
                        : <span className="f-tx__img f-tx__img--empty"><Icon name={t.news ? 'news' : 'file'} /></span>}
                      <span className="f-tx__main">
                        <b className="f-tx__title">{t.title}</b>
                        <small className="f-tx__meta">{t.category}{t.date ? ` · ${fmtDate(t.date)}` : ''}</small>
                      </span>
                      <span className="f-tx__n"><b>{fmt(t.count)}</b><small>ko‘rish</small></span>
                    </>
                  );
                  return <li key={t.key}>{t.href ? <Link href={t.href}>{inner}</Link> : <div>{inner}</div>}</li>;
                })}
              </ul>
            ) : <p className="f-empty">Ko‘rishlar hali yozilmagan. Saytda yangilik yoki e’lon ochilganda shu yerda ko‘rinadi.</p>}
          </Card>

          <Card icon="search" tone="green" title="Qidiruv so‘rovlari" href={CONSOLE_URL}>
            {search ? (donutParts.length ? (
              <div className="f-donut">
                <Donut parts={donutParts} center={fmt(search.totals.clicks)} caption="bosish" />
                <ul>
                  {donutParts.map((p) => (
                    <li key={p.label}>
                      <i className={`t-${p.tone}`} />
                      <span className="f-donut__label" title={p.label}>{p.label}</span>
                      <b>{fmt(p.value)}</b>
                      <small>{Math.round((p.value / Math.max(1, search.totals.clicks)) * 100)}%</small>
                    </li>
                  ))}
                </ul>
              </div>
            ) : <p className="f-empty">Bu davrda bosishlar yo‘q</p>) : <GscState error={searchError} />}
          </Card>

          <Card icon="award" tone="orange" title="Qidiruv samaradorligi" href={CONSOLE_URL}>
            {search ? (goals.length ? (
              <ul className="f-goals">
                {goals.map((q, i) => {
                  const tone = ['green', 'blue', 'pink'][i];
                  return (
                    <li key={q.query}>
                      <span className={`f-goals__ic t-soft-${tone}`}><Icon name="search" /></span>
                      <div>
                        <p className="f-goals__top"><b>{q.query}</b><em>{pct1(q.ctr)}</em></p>
                        <DotProgress value={q.ctr} tone={tone} />
                        <p className="f-goals__sub"><span>O‘rtacha o‘rin: {q.position.toFixed(1).replace('.', ',')}</span><span><b>{fmt(q.clicks)}</b> / {fmt(q.impressions)}</span></p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="f-empty">Bu davrda so‘rovlar yo‘q</p>) : <GscState error={searchError} />}
          </Card>
        </div>
      )}
    </div>
  );
}
