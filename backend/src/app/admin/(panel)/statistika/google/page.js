import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Icon } from '@/components/ui';
import { Trend } from '@/components/DashCharts';
import SearchMetrics from '@/components/SearchMetrics';
import { Card, GscState, LinkPager, LinkTabs, ShareBar, StatHead, TableSearch } from '@/components/StatParts';
import { demoSearchDetail } from '@/lib/dashboard-demo';
import { fmtDate } from '@/lib/format';
import { getCurrentUser } from '@/lib/auth';
import { gscConfigured, loadSearchDetail } from '@/lib/gsc';
import { can } from '@/lib/roles';
import { fmt, fmtPct, fmtPos, isDemoUser, pickOption, withQuery } from '@/lib/stats';
import { tashkentDay } from '@/lib/views';
import '../../../../dashboard.css';

export const metadata = { title: 'Google qidiruvi statistikasi' };
export const dynamic = 'force-dynamic';

const PATH = '/admin/statistika/google';
const CONSOLE_URL = 'https://search.google.com/search-console';
const PERIODS = ['7', '28', '90'];
const TABS = [
  { id: 'sorovlar', label: 'So‘rovlar', head: 'So‘rov', search: 'So‘rov bo‘yicha izlash' },
  { id: 'sahifalar', label: 'Sahifalar', head: 'Sahifa', search: 'Manzil bo‘yicha izlash' },
  { id: 'qurilmalar', label: 'Qurilmalar', head: 'Qurilma' },
  { id: 'mamlakatlar', label: 'Mamlakatlar', head: 'Mamlakat' },
];
// Kattasi yaxshi; o'rinda kichigi yaxshi
const SORTS = [
  { id: 'clicks', label: 'Bosishlar' },
  { id: 'impressions', label: 'Ko‘rsatilishlar' },
  { id: 'ctr', label: 'CTR' },
  { id: 'position', label: 'O‘rin', asc: true },
];
const SIZE = 25;
const DEVICES = { MOBILE: 'Telefon', DESKTOP: 'Kompyuter', TABLET: 'Planshet' };
const COUNTRIES = { uzb: 'O‘zbekiston', rus: 'Rossiya', kaz: 'Qozog‘iston', kgz: 'Qirg‘iziston', tjk: 'Tojikiston', tkm: 'Turkmaniston', tur: 'Turkiya', usa: 'AQSh', deu: 'Germaniya', kor: 'Janubiy Koreya', gbr: 'Buyuk Britaniya', chn: 'Xitoy', jpn: 'Yaponiya', ind: 'Hindiston' };

function pagePath(url) {
  try {
    const u = new URL(url);
    return decodeURI(u.pathname + u.search);
  } catch {
    return url;
  }
}

/** O'rin o'zgarishi: oldingi o'rindan yuqoriga ko'tarilgan bo'lsa musbat va yashil */
function PositionDelta({ now, before }) {
  if (!before) return <span className="f-trend"><em className="is-flat">yangi</em></span>;
  const d = before - now;
  if (Math.abs(d) < 0.05) return <span className="f-trend"><em className="is-flat">0</em></span>;
  return <span className="f-trend"><em className={d > 0 ? 'is-up' : 'is-down'}>{d > 0 ? '+' : '−'}{fmtPos(Math.abs(d))}</em></span>;
}

export default async function GoogleDetailPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!can(user, 'content')) redirect('/admin');
  const sp = await searchParams;
  const davr = pickOption(sp.davr, PERIODS, '28');
  const tab = pickOption(sp.tab, TABS.map((t) => t.id), 'sorovlar');
  const sort = pickOption(sp.sort, SORTS.map((s) => s.id), 'clicks');
  const metric = typeof sp.m === 'string' ? sp.m : sort === 'clicks' ? 'clicks' : sort;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const params = { davr, tab, sort, q, m: sp.m };
  const days = Number(davr);
  const demo = isDemoUser(user);

  let data = null;
  let error = null;
  if (demo) {
    data = demoSearchDetail({ today: tashkentDay(), days });
  } else if (gscConfigured()) {
    try {
      data = await loadSearchDetail(days);
    } catch (e) {
      error = String(e.message || e).slice(0, 200);
    }
  }

  const periodTabs = <LinkTabs label="Davr" items={PERIODS.map((d) => ({ label: `${d} kun`, href: withQuery(PATH, params, { davr: d, page: '' }), active: d === davr }))} />;
  if (!data) {
    return (
      <div className="f-wrap">
        <StatHead title="Google qidiruvi">{periodTabs}</StatHead>
        <Card icon="globe" tone="green" title="Search Console"><GscState error={error} /></Card>
      </div>
    );
  }

  const current = TABS.find((t) => t.id === tab);
  const source = {
    sorovlar: data.queries.map((r) => ({ ...r, id: r.query, name: r.query })),
    sahifalar: data.pages.map((r) => ({ ...r, id: r.key, name: pagePath(r.key), url: r.key })),
    qurilmalar: data.devices.map((r) => ({ ...r, id: r.key, name: DEVICES[r.key] ?? r.key })),
    mamlakatlar: data.countries.map((r) => ({ ...r, id: r.key, name: COUNTRIES[r.key] ?? r.key.toUpperCase() })),
  }[tab];
  const needle = q.toLocaleLowerCase('uz');
  const filtered = (current.search && needle ? source.filter((r) => r.name.toLocaleLowerCase('uz').includes(needle)) : source);
  const asc = SORTS.find((s) => s.id === sort).asc;
  const sorted = [...filtered].sort((a, b) => (asc ? a[sort] - b[sort] : b[sort] - a[sort]));
  const pages = Math.max(1, Math.ceil(sorted.length / SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(sp.page, 10) || 1));
  const visible = sorted.slice((page - 1) * SIZE, page * SIZE);
  const isQueries = tab === 'sorovlar';
  const prevLabel = `oldingi ${days} kunga nisbatan`;

  return (
    <div className="f-wrap">
      <StatHead title="Google qidiruvi" desc={`${fmtDate(data.range.start)} – ${fmtDate(data.range.end)}. Google ma’lumoti 2–3 kun kechikadi, so‘nggi kunlar hali to‘liq bo‘lmasligi mumkin.`} demo={demo}>
        <a href={CONSOLE_URL} target="_blank" rel="noopener noreferrer" className="f-act f-act--line s-consolelink"><Icon name="external" />Search Console</a>
        {periodTabs}
      </StatHead>

      <SearchMetrics daily={data.daily} totals={data.totals} previous={data.previous} initial={metric} prevLabel={prevLabel} />

      <details className="s-details s-details--frame">
        <summary>Kunlar bo‘yicha aniq sonlar</summary>
        <div className="a-tablewrap">
          <table className="s-table">
            <thead><tr><th>Sana</th><th className="s-num">Bosishlar</th><th className="s-num">Ko‘rsatilishlar</th><th className="s-num">CTR</th><th className="s-num">O‘rtacha o‘rin</th></tr></thead>
            <tbody>
              {[...data.daily].reverse().map((d) => (
                <tr key={d.date}>
                  <td>{fmtDate(d.date)}</td>
                  <td className="s-num">{fmt(d.clicks)}</td>
                  <td className="s-num">{fmt(d.impressions)}</td>
                  <td className="s-num">{fmtPct(d.ctr)}</td>
                  <td className="s-num">{fmtPos(d.position)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <Card id="tafsilot" icon="search" tone="green" title="Kesimlar bo‘yicha">
        <div className="s-toolbar">
          <LinkTabs label="Kesim" items={TABS.map((t) => ({ label: t.label, href: withQuery(PATH, params, { tab: t.id === 'sorovlar' ? '' : t.id, q: '', page: '' }), active: t.id === tab }))} />
          {current.search && <TableSearch action={PATH} hidden={{ davr, tab: isQueries ? '' : tab, sort, m: sp.m }} value={q} placeholder={current.search} />}
          <span className="s-count">{fmt(sorted.length)} ta</span>
        </div>
        {visible.length ? (
          <div className="a-tablewrap">
            <table className="s-table">
              <thead>
                <tr>
                  <th className="s-rank">№</th>
                  <th>{current.head}</th>
                  {SORTS.map((s) => (
                    <th key={s.id} className="s-num" aria-sort={s.id === sort ? (s.asc ? 'ascending' : 'descending') : undefined}>
                      <Link href={withQuery(PATH, params, { sort: s.id === 'clicks' ? '' : s.id, page: '' })} scroll={false} className={`s-sort${s.id === sort ? ' is-active' : ''}`}>
                        {s.label}{s.id === sort && <Icon name={s.asc ? 'caretUp' : 'caretDown'} />}
                      </Link>
                    </th>
                  ))}
                  {isQueries && <th className="s-num">Bosish o‘zgarishi</th>}
                  {isQueries && <th className="s-num">O‘rin o‘zgarishi</th>}
                  {!isQueries && <th className="s-sharecol">Bosish ulushi</th>}
                </tr>
              </thead>
              <tbody>
                {visible.map((r, i) => (
                  <tr key={r.id}>
                    <td className="s-rank">{(page - 1) * SIZE + i + 1}</td>
                    <td className="s-name">
                      {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" title={r.url}>{r.name}</a> : r.name}
                    </td>
                    <td className={`s-num${sort === 'clicks' ? ' is-sorted' : ''}`}>{fmt(r.clicks)}</td>
                    <td className={`s-num${sort === 'impressions' ? ' is-sorted' : ''}`}>{fmt(r.impressions)}</td>
                    <td className={`s-num${sort === 'ctr' ? ' is-sorted' : ''}`}>{fmtPct(r.ctr)}</td>
                    <td className={`s-num${sort === 'position' ? ' is-sorted' : ''}`}>{fmtPos(r.position)}</td>
                    {isQueries && <td className="s-num"><Trend cur={r.clicks} prev={r.prev?.clicks ?? 0} /></td>}
                    {isQueries && <td className="s-num"><PositionDelta now={r.position} before={r.prev?.position} /></td>}
                    {!isQueries && <td className="s-sharecol"><ShareBar value={r.clicks} total={data.totals.clicks} tone="green" showPct /></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="f-empty">{q ? `«${q}» bo‘yicha natija topilmadi` : 'Bu davrda ma’lumot yo‘q'}</p>}
        <LinkPager page={page} pages={pages} hrefOf={(p) => `${withQuery(PATH, params, { page: p > 1 ? p : '' })}#tafsilot`} />
        <p className="s-note"><Icon name="info" />Google maxfiylik uchun kam uchraydigan so‘rovlarni bermaydi, shuning uchun qatorlar yig‘indisi yuqoridagi jamidan kam bo‘lishi mumkin.</p>
      </Card>
    </div>
  );
}
