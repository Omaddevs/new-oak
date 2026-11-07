import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Icon } from '@/components/ui';
import { Legend, MirrorBars, Trend } from '@/components/DashCharts';
import { Card, Kpi, LinkTabs, ShareBar, StatHead } from '@/components/StatParts';
import { demoAppealsDetail } from '@/lib/dashboard-demo';
import { fmtDate } from '@/lib/format';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { can } from '@/lib/roles';
import { addDays, addMonths, appealsDetail, bucketDays, fmt, isDemoUser, pickOption, sum, sumDays, withQuery } from '@/lib/stats';
import { tashkentDay } from '@/lib/views';
import '../../../../dashboard.css';

export const metadata = { title: 'Murojaatlar statistikasi' };
export const dynamic = 'force-dynamic';

const PATH = '/admin/statistika/murojaatlar';
const LIST = '/admin/murojaatlar';
const PERIODS = [
  { id: '1', label: 'Bu oy', prev: 'o‘tgan oyga nisbatan' },
  { id: '3', label: '3 oy', prev: 'oldingi 3 oyga nisbatan' },
  { id: '6', label: '6 oy', prev: 'oldingi 6 oyga nisbatan' },
];
const STATUSES = [
  { id: 'new', label: 'Yangi', tone: 'pink' },
  { id: 'in_progress', label: 'Ko‘rib chiqilmoqda', tone: 'yellow' },
  { id: 'done', label: 'Yakunlangan', tone: 'green' },
  { id: 'rejected', label: 'Rad etilgan', tone: 'ink' },
];
const KINDS = [
  { id: 'contact', label: 'Onlayn murojaat', tone: 'blue' },
  { id: 'corruption', label: 'Korrupsiya bo‘yicha', tone: 'pink' },
];
const SERIES = [{ label: 'Kelgan', tone: 'blue' }, { label: 'Yopilgan', tone: 'midgray' }];

function closeTime(hours) {
  if (hours == null) return '—';
  if (hours < 24) return `${fmt(hours)} soat`;
  return `${(hours / 24).toFixed(1).replace('.', ',')} kun`;
}

function Breakdown({ rows, counts, total, hrefOf }) {
  return (
    <ul className="s-breakdown">
      {rows.map((r) => {
        const n = counts[r.id] ?? 0;
        const label = <><i className={`t-${r.tone}`} />{r.label}</>;
        return (
          <li key={r.id}>
            {hrefOf ? <Link href={hrefOf(r.id)} className="s-breakdown__label">{label}</Link> : <span className="s-breakdown__label">{label}</span>}
            <b>{fmt(n)}</b>
            <small>{total ? Math.round((n / total) * 100) : 0}%</small>
            <ShareBar value={n} total={total} tone={r.tone} />
          </li>
        );
      })}
    </ul>
  );
}

export default async function AppealsDetailPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!can(user, 'appeals')) redirect('/admin');
  const sp = await searchParams;
  const davr = pickOption(sp.davr, PERIODS.map((p) => p.id), '1');
  const meta = PERIODS.find((p) => p.id === davr);
  const months = Number(davr);

  const today = tashkentDay();
  const month = today.slice(0, 7);
  const from = `${addMonths(month, -(months - 1))}-01`;
  const prevTo = addDays(from, -1);
  const prevFrom = `${addMonths(month, -(2 * months - 1))}-01`;

  const demo = isDemoUser(user);
  const data = demo
    ? demoAppealsDetail({ from, to: today, prevFrom, prevTo, months })
    : appealsDetail(getDb(), { from, to: today, prevFrom });

  const came = sumDays(data.came, from, today);
  const closed = sumDays(data.closed, from, today);
  const prevCame = sumDays(data.came, prevFrom, prevTo);
  const prevClosed = sumDays(data.closed, prevFrom, prevTo);

  const buckets = bucketDays(from, today);
  const columns = buckets.map((b) => ({ label: b.label, title: b.title, from: b.from, up: sumDays(data.came, b.from, b.to), down: sumDays(data.closed, b.from, b.to) }));
  const every = Math.max(1, Math.ceil(columns.length / 14));
  const labels = columns.map((c, index) => ({ index, text: c.label })).filter(({ index }) => (columns.length - 1 - index) % every === 0);
  const hasChart = columns.some((c) => c.up || c.down);
  const statusTotal = sum(Object.values(data.byStatus));
  const kindTotal = sum(Object.values(data.byKind));

  return (
    <div className="f-wrap">
      <StatHead title="Murojaatlar" desc={`${fmtDate(from)} – ${fmtDate(today)}`} demo={demo}>
        <Link href={LIST} className="f-act f-act--line s-consolelink"><Icon name="appeals" />Murojaatlar ro‘yxati</Link>
        <LinkTabs label="Davr" items={PERIODS.map((p) => ({ label: p.label, href: withQuery(PATH, { davr: p.id === '1' ? '' : p.id }), active: p.id === davr }))} />
      </StatHead>

      <div className="s-kpis">
        <Kpi label="Kelib tushgan" tone="blue" value={fmt(came)} trend={<Trend cur={came} prev={prevCame} suffix={meta.prev} />} />
        <Kpi label="Yopilgan" tone="midgray" value={fmt(closed)} trend={<Trend cur={closed} prev={prevClosed} suffix={meta.prev} />} sub="Yakunlangan va rad etilgan" />
        <Kpi label="Kutmoqda" tone="pink" value={fmt(data.pending)} sub="Hozirgi holat: yangi va ko‘rib chiqilayotgan" href={`${LIST}?status=new`} />
        <Kpi label="O‘rtacha yopish vaqti" tone="green" value={closeTime(data.avgCloseHours)} sub="Tushgan paytdan oxirgi o‘zgarishgacha" />
      </div>

      <Card icon="chart" tone="violet" title={months > 1 ? 'Haftalar bo‘yicha' : 'Kunlar bo‘yicha'}>
        {hasChart ? (
          <>
            <div className="s-chartscroll"><MirrorBars columns={columns} labels={labels} w={1000} h={220} maxBar={16} /></div>
            <Legend items={SERIES} />
            <details className="s-details">
              <summary>Aniq sonlar jadvali</summary>
              <div className="a-tablewrap">
                <table className="s-table">
                  <thead><tr><th>{months > 1 ? 'Hafta' : 'Sana'}</th><th className="s-num">Kelgan</th><th className="s-num">Yopilgan</th></tr></thead>
                  <tbody>
                    {[...columns].reverse().map((c) => (
                      <tr key={c.from}><td>{c.title}</td><td className="s-num">{fmt(c.up)}</td><td className="s-num">{fmt(c.down)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        ) : <p className="f-empty">Bu davrda murojaat kelib tushmagan</p>}
      </Card>

      <div className="f-row s-row--2">
        <Card icon="check" tone="green" title="Holati bo‘yicha">
          <Breakdown rows={STATUSES} counts={data.byStatus} total={statusTotal} hrefOf={(id) => `${LIST}?status=${id}`} />
        </Card>
        <Card icon="appeals" tone="orange" title="Turi bo‘yicha">
          <Breakdown rows={KINDS} counts={data.byKind} total={kindTotal} />
        </Card>
      </div>
    </div>
  );
}
