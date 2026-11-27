import Link from 'next/link';
import { Icon } from '@/components/ui';
import { DotProgress, Trend } from '@/components/DashCharts';
import { Gauge, KeyList, MiniBars, NCard, NFoot, RankBars, Ring, ShareBlocks, StackColumns, WaveArea, WeekHeat } from '@/components/DashboardParts';
import { GscState } from '@/components/StatParts';
import ViewsFlow from '@/components/ViewsFlow';
import { demoStats } from '@/lib/dashboard-demo';
import { assetUrl, fmtDate } from '@/lib/format';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { gscConfigured, loadSearchStats } from '@/lib/gsc';
import { POLL_CHOICES, POLL_LABELS, pollResults } from '@/lib/poll';
import { can } from '@/lib/roles';
import { addDays, addMonths, CATS, CAT_SQL, fmt, isDemoUser, MONTHS, MONTHS_FULL, refLabel, refTitle, sum } from '@/lib/stats';
import { tashkentDay } from '@/lib/views';
import '../../dashboard.css';

export const metadata = { title: 'Boşqaruv paneli' };
export const dynamic = 'force-dynamic';

const WEEKDAYS = ['Ya', 'Du', 'Se', 'Ç', 'Pa', 'Ju', 'Ş'];
const WEEK_ORDER = ['Du', 'Se', 'Ç', 'Pa', 'Ju', 'Ş', 'Ya'];
const QUERY_COLORS = ['n-c1', 'n-c2', 'n-c3', 'n-c4', 'n-c5'];
const APPEAL_SERIES = [
  { label: 'Bajarilgan', color: 'n-s1' },
  { label: 'Rad etilgan', color: 'n-s2' },
  { label: 'Jarayonda', color: 'n-s3' },
];

// Batafsil sahifalar: karta davri bilan ochiladi
const VIEWS_HREF = '/admin/statistika/korishlar';
const GOOGLE_HREF = '/admin/statistika/google';
const APPEALS_HREF = '/admin/statistika/murojaatlar';

const monthLabel = (key) => MONTHS[Number(key.slice(5)) - 1];
const monthTitle = (key) => `${MONTHS_FULL[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`;
const pct1 = (v) => `${Math.round(v * 100)}%`;
const share = (v, total) => (total ? `${((v / total) * 100).toFixed(1).replace('.0', '').replace('.', ',')}%` : '0%');
const short = (iso) => fmtDate(iso).slice(0, 5);

/** Grafik davrlari: 14 kun, 8 hafta (dushanbadan), 12 oy. Oxirgi ustun — joriy davr */
function flowPeriods(today, monthKeys) {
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
    oy: monthKeys.map((m) => ({ label: monthLabel(m), title: monthTitle(m), from: `${m}-01`, to: `${m}-31` })),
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
    return {
      key: `${r.kind}:${r.ref}`,
      title: refTitle(r.kind, r.ref, news?.title),
      image: news?.image ?? null,
      href: news ? `/admin/yangiliklar/${news.id}` : null,
      category: refLabel(r.kind, news?.type),
      date: news?.date ?? null,
      count: r.c,
      news: Boolean(news),
    };
  });
  const days = Object.fromEntries(db.prepare('SELECT day d, SUM(n) c FROM views WHERE day >= ? GROUP BY day').all(addDays(today, -41)).map((r) => [r.d, r.c]));
  return {
    week: byCat(addDays(today, -6), today),
    prevWeek: byCat(addDays(today, -13), addDays(today, -7)),
    // Standart: oxirgi tugagan davr. Joriy davr hali to'lmagan
    flow: Object.fromEntries(Object.entries(flowPeriods(today, monthKeys)).map(([id, cols]) => [id, {
      columns: cols.map(({ label, title, from, to }) => ({ label, title, parts: byCat(from, to) })),
      initial: cols.length - 2,
    }])),
    top,
    days,
  };
}

function realAppeals(db, monthKeys) {
  const rows = db.prepare(`SELECT strftime('%Y-%m', created_at, '+5 hours') m, status, COUNT(*) c FROM appeals
    WHERE strftime('%Y-%m', created_at, '+5 hours') >= ? GROUP BY m, status`).all(monthKeys[0]);
  const count = (m, statuses) => sum(rows.filter((r) => r.m === m && statuses.includes(r.status)).map((r) => r.c));
  const months = monthKeys.map((key) => ({
    key,
    label: monthLabel(key),
    title: monthTitle(key),
    done: count(key, ['done']),
    rejected: count(key, ['rejected']),
    open: count(key, ['new', 'in_progress']),
  }));
  const byStatus = Object.fromEntries(db.prepare('SELECT status, COUNT(*) c FROM appeals GROUP BY status').all().map((r) => [r.status, r.c]));
  const total = (m) => (m ? m.done + m.rejected + m.open : 0);
  return {
    month: total(months.at(-1)),
    prevMonth: total(months.at(-2)),
    byStatus: { new: byStatus.new ?? 0, in_progress: byStatus.in_progress ?? 0, done: byStatus.done ?? 0, rejected: byStatus.rejected ?? 0 },
    statusScope: 'Jami',
    months,
  };
}

/** Bajarilgan murojaatlar ulushi: { rate, total } */
function doneRate(months) {
  const total = sum(months.map((m) => m.done + m.rejected + m.open));
  return { rate: total ? sum(months.map((m) => m.done)) / total : 0, total };
}

/** Issiqlik xaritasi: oxirgi 5 hafta, dushanbadan. Kelmagan kunlar bo'sh */
function heatRows(days, today) {
  const monday = addDays(today, -((new Date(today).getUTCDay() + 6) % 7));
  return [4, 3, 2, 1, 0].map((back) => {
    const from = addDays(monday, -back * 7);
    return {
      label: short(from),
      cells: WEEK_ORDER.map((_, i) => {
        const date = addDays(from, i);
        return { date, title: fmtDate(date), value: date > today ? null : (days[date] ?? 0) };
      }),
    };
  });
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  // Super administrator: faqat Antikorrupsiya bölimi
  if (user && !user.mustChangePassword && !user.mustSetupTwoFactor && !can(user, 'dashboard') && can(user, 'corruption')) redirect('/admin/korrupsiya');
  const db = getDb();
  const showContent = can(user, 'content');
  const showAppeals = can(user, 'appeals');
  const today = tashkentDay();
  const month = today.slice(0, 7);
  const monthKeys = Array.from({ length: 12 }, (_, i) => addMonths(month, i - 11));

  let stats;
  if (isDemoUser(user)) {
    const latestNews = db.prepare("SELECT id, title, type, date, image FROM news WHERE status = 'published' AND image IS NOT NULL AND image != '' ORDER BY date DESC, id DESC LIMIT 3").all();
    stats = demoStats({ monthKeys, monthLabel, monthTitle, latestNews, today, periods: flowPeriods(today, monthKeys) });
  } else {
    const views = showContent ? realViews(db, today, monthKeys) : null;
    const appeals = showAppeals ? realAppeals(db, monthKeys) : null;
    let search = null;
    let searchError = null;
    if (showContent && gscConfigured()) {
      try {
        search = await loadSearchStats();
      } catch (e) {
        searchError = String(e.message || e).slice(0, 200);
      }
    }
    stats = { demo: false, views, appeals, search, searchError, audience: null };
  }
  const { views, appeals, search, searchError } = stats;
  // Sahifalar, davlatlar va manbalar hozircha faqat demo rejimda: haqiqiy yig'ish hali ulanmagan
  const audience = views ? stats.audience : null;
  const audienceEmpty = <p className="f-empty">Hozirça ma’lumot yöq. Taşriflar statistikasi tez orada ulanadi.</p>;

  // Sana bo'yicha: Google so'nggi kunni hali bermagan bo'lsa ham davr batafsil sahifadagi bilan bir xil
  const weekStart = search ? addDays(search.range.end, -6) : '';
  const last7 = search ? search.daily.filter((d) => d.date >= weekStart) : [];
  const prev7 = search ? search.daily.filter((d) => d.date < weekStart && d.date >= addDays(weekStart, -7)) : [];
  const clicks7 = sum(last7.map((d) => d.clicks));
  const prevClicks7 = sum(prev7.map((d) => d.clicks));
  const queryParts = search ? (() => {
    const top = [...search.queries].sort((a, b) => b.clicks - a.clicks).slice(0, 4);
    const rest = search.totals.clicks - sum(top.map((q) => q.clicks));
    return [...top.map((q) => ({ label: q.query, value: q.clicks })), ...(rest > 0 ? [{ label: 'Boşqalar', value: rest }] : [])]
      .map((p, i) => ({ ...p, color: QUERY_COLORS[i] }));
  })() : [];
  const goals = search ? [...search.queries].sort((a, b) => b.clicks - a.clicks).slice(0, 3) : [];
  const updated = new Date(Date.now() + 5 * 3600000).toISOString().slice(11, 16);

  // Ko'rishlar kartalari
  const weekTotal = views ? sum(views.week) : 0;
  const prevWeekTotal = views ? sum(views.prevWeek) : 0;
  const weekBars = views ? views.flow.kun.columns.slice(-7).map((c) => ({ title: c.title, value: sum(c.parts) })) : [];
  const newsAndNotices = views ? views.week[0] + views.week[1] : 0;

  // Murojaatlar kartalari
  const status = appeals?.byStatus;
  const statusTotal = status ? status.new + status.in_progress + status.done + status.rejected : 0;
  const statusParts = status ? [
    { label: 'Bajarilgan', value: status.done, color: 'n-s1' },
    { label: 'Jarayonda', value: status.in_progress, color: 'n-s2' },
    { label: 'Yangi', value: status.new, color: 'n-s3' },
    { label: 'Rad etilgan', value: status.rejected, color: 'n-s4' },
  ] : [];
  const recent = appeals ? doneRate(appeals.months.slice(-6)) : null;
  const before = appeals ? doneRate(appeals.months.slice(0, 6)) : null;
  const rateDelta = recent && before?.total ? (recent.rate - before.rate) * 100 : null;

  // Saytdagi "Sörovnoma": haqiqiy ovozlar (demo akkauntda ham)
  const poll = showContent ? pollResults() : null;

  return (
    <div className="n-wrap">
      <h1 className="a-sr">Boşqaruv paneli</h1>
      <div className="n-crumbs">
        <nav aria-label="Yöl">
          <Icon name="house" /><span>Boş sahifa</span><Icon name="right" /><span aria-current="page">Boşqaruv paneli</span>
        </nav>
        <p>
          {stats.demo && <span className="f-demo" title="Bu raqamlar namuna, haqiqiy statistika emas"><Icon name="info" />Demo ma’lumotlar</span>}
          <span className="n-updated">Yangilangan: bugun, {updated}</span>
        </p>
      </div>

      <div className="n-grid">
        <div className="n-col n-col--wide">
          <div className="n-pair">
            {views && (
              <NCard title="Körişlar (7 kun)" href={`${VIEWS_HREF}?davr=7`}>
                <div className="n-statrow">
                  <div className="n-stat"><b>{fmt(weekTotal)}</b><Trend cur={weekTotal} prev={prevWeekTotal} /></div>
                  <MiniBars items={weekBars} />
                </div>
                <NFoot text={`Ötgan hafta: ${fmt(prevWeekTotal)}`} href={`${VIEWS_HREF}?davr=7`} label="Körişlar: batafsil" />
              </NCard>
            )}
            {views && (
              <NCard title="Google’dan kirişlar (7 kun)" href={`${GOOGLE_HREF}?davr=7&m=clicks`} className="n-card--wave">
                {search ? (
                  <>
                    <div className="n-stat"><b>{fmt(clicks7)}</b><Trend cur={clicks7} prev={prevClicks7} /></div>
                    <WaveArea points={last7.map((d) => ({ label: WEEKDAYS[new Date(d.date).getUTCDay()], value: d.clicks }))} caption={`Ötgan hafta: ${fmt(prevClicks7)}`} />
                  </>
                ) : <GscState error={searchError} />}
              </NCard>
            )}
            {appeals && (
              <NCard title="Murojaatlar holati">
                <Link href={APPEALS_HREF} className="n-card__side">{appeals.statusScope} bajarilgan <b>{fmt(status.done)}</b></Link>
                <span className="n-progress" role="img" aria-label={`Bajarilgan: ${share(status.done, statusTotal)}`}><i style={{ width: `${statusTotal ? (status.done / statusTotal) * 100 : 0}%` }} /></span>
                <div className="n-tasks">
                  <KeyList items={statusParts.map((p) => ({ ...p, text: fmt(p.value) }))} />
                  <Ring parts={statusParts} center={fmt(statusTotal)} caption="jami" />
                </div>
              </NCard>
            )}
            {appeals && (
              <NCard title="Murojaatlar (bu oy)" href={APPEALS_HREF}>
                <div className="n-stat"><b>{fmt(appeals.month)}</b><Trend cur={appeals.month} prev={appeals.prevMonth} /></div>
                <NFoot text={`Ötgan oy: ${fmt(appeals.prevMonth)}`} href="/admin/murojaatlar" label="Murojaatlar röyxati" />
              </NCard>
            )}
          </div>

          {views && (
            <section className="n-card n-card--flow">
              <ViewsFlow flow={views.flow} series={CATS} href={`${VIEWS_HREF}?davr=90`} />
            </section>
          )}
        </div>

        {(views || appeals) && (
          <div className="n-col">
            {views && (
              <NCard title="Qidiruv sörovlari" href={`${GOOGLE_HREF}?davr=28#tafsilot`} className="n-card--traffic">
                {search ? (queryParts.length ? (
                  <>
                    <ShareBlocks parts={queryParts} />
                    <KeyList items={queryParts.map((p) => ({ ...p, text: share(p.value, search.totals.clicks) }))} />
                  </>
                ) : <p className="f-empty">Bu davrda bosişlar yöq</p>) : <GscState error={searchError} />}
                <footer className="n-report">
                  <b>Töliq hisobot</b>
                  <Link href={`${GOOGLE_HREF}?davr=28`} className="n-outbtn"><Icon name="chart" />Oçiş</Link>
                </footer>
              </NCard>
            )}
            {appeals && (
              <NCard title="Bajariş darajasi" href={`${APPEALS_HREF}?davr=180`} className="n-card--grow">
                <div className="n-rate">
                  <b>{recent.total ? `${Math.round(recent.rate * 100)}%` : '—'}</b>
                  <span>
                    {rateDelta === null
                      ? 'oxirgi 6 oyda'
                      : `${rateDelta > 0 ? '+' : ''}${rateDelta.toFixed(1).replace('.', ',')} punkt, oldingi 6 oyga nisbatan`}
                  </span>
                </div>
                {recent.total ? (
                  <StackColumns
                    series={APPEAL_SERIES}
                    columns={appeals.months.slice(-6).map((m) => ({ key: m.key, label: m.label, title: m.title, parts: [m.done, m.rejected, m.open] }))}
                  />
                ) : <p className="f-empty">Hozirça murojaat kelib tuşmagan</p>}
              </NCard>
            )}
          </div>
        )}

        {views && (
          <div className="n-col">
            <section className="n-heroCard">
              <img src="/logo.png" alt="" className="n-heroCard__mark" />
              <header className="n-card__head"><h2>Jami körişlar (7 kun)</h2><Link href={`${VIEWS_HREF}?davr=7`} className="n-card__more" aria-label="Jami körişlar: batafsil" title="Batafsil"><Icon name="more" /></Link></header>
              <Gauge share={weekTotal ? newsAndNotices / weekTotal : 0} value={fmt(weekTotal)} caption="köriş" />
              <div className="n-heroCard__pair">
                <div><p><i className="is-solid" /><b>{fmt(newsAndNotices)}</b></p><small>Yangilik va e’lonlar</small></div>
                <div><p><i /><b>{fmt(views.week[2])}</b></p><small>Himoya e’lonlari</small></div>
              </div>
              <div className="n-heroCard__foot">
                <h3>Körişlar tarkibi</h3>
                <div className="n-heroCard__bar" role="img" aria-label={CATS.map((c, i) => `${c.label}: ${share(views.week[i], weekTotal)}`).join(', ')}>
                  {CATS.map((c, i) => (views.week[i] > 0 ? <span key={c.id} className={`is-${i}`} style={{ flexGrow: views.week[i] }} title={`${c.label}: ${fmt(views.week[i])}`} /> : null))}
                </div>
                <ul>
                  {CATS.map((c, i) => <li key={c.id}><i className={`is-${i}`} /><span>{c.label}</span><b>{share(views.week[i], weekTotal)}</b></li>)}
                </ul>
              </div>
            </section>
            <NCard title="Kunlar böyiça körişlar" href={`${VIEWS_HREF}?davr=28`} className="n-card--grow">
              <WeekHeat rows={heatRows(views.days, today)} days={WEEK_ORDER} />
            </NCard>
          </div>
        )}
      </div>

      {views && (
        <div className={`n-bottom ${poll ? 'n-bottom--3' : ''}`}>
          <NCard title="Eng köp körilganlar" href={`${VIEWS_HREF}?davr=28#materiallar`}>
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
                      <span className="f-tx__n"><b>{fmt(t.count)}</b><small>köriş</small></span>
                    </>
                  );
                  return <li key={t.key}>{t.href ? <Link href={t.href}>{inner}</Link> : <div>{inner}</div>}</li>;
                })}
              </ul>
            ) : <p className="f-empty">Körişlar hali yozilmagan. Saytda yangilik yoki e’lon oçilganda şu yerda körinadi.</p>}
          </NCard>

          <NCard title="Qidiruv samaradorligi" href={`${GOOGLE_HREF}?davr=28&sort=ctr&m=ctr#tafsilot`}>
            {search ? (goals.length ? (
              <ul className="f-goals">
                {goals.map((q) => (
                  <li key={q.query}>
                    <span className="f-goals__ic t-soft-blue"><Icon name="search" /></span>
                    <div>
                      <p className="f-goals__top"><b>{q.query}</b><em>{pct1(q.ctr)}</em></p>
                      <DotProgress value={q.ctr} tone="blue" />
                      <p className="f-goals__sub"><span>Örtaça örin: {q.position.toFixed(1).replace('.', ',')}</span><span><b>{fmt(q.clicks)}</b> / {fmt(q.impressions)}</span></p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="f-empty">Bu davrda sörovlar yöq</p>) : <GscState error={searchError} />}
          </NCard>

          {poll && (
            <NCard title="Saytga baho (sörovnoma)">
              <p className="n-card__sub">Jami ovozlar: {fmt(poll.total)}. Bitta qurilmadan bitta ovoz</p>
              {poll.total ? (
                <RankBars items={POLL_CHOICES.map((c) => ({
                  key: c,
                  label: `${POLL_LABELS[c]} · ${Math.round((poll.counts[c] / poll.total) * 100)}%`,
                  value: poll.counts[c],
                }))} />
              ) : <p className="f-empty">Hali ovoz berilmagan. Sörovnoma saytning boş sahifasida, “Biz bilan boğlaning” bölimida.</p>}
            </NCard>
          )}
        </div>
      )}

      {views && (
        <div className="n-trio">
          <NCard title="Ommabop sahifalar">
            <p className="n-card__sub">Oxirgi 7 kun, körişlar</p>
            {audience ? <RankBars items={audience.pages} /> : audienceEmpty}
          </NCard>
          <NCard title="Top 10 davlat">
            <p className="n-card__sub">Oxirgi 7 kun, körişlar</p>
            {audience ? <RankBars items={audience.countries} /> : audienceEmpty}
          </NCard>
          <NCard title="Qayerdan kelişmoqda">
            <p className="n-card__sub">Oxirgi 7 kun, körişlar</p>
            {audience ? (
              <>
                <RankBars items={audience.sources} />
                <h3 className="n-rank__label">Havolalar</h3>
                <RankBars items={audience.referrers} />
              </>
            ) : audienceEmpty}
          </NCard>
        </div>
      )}
    </div>
  );
}
