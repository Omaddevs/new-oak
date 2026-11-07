import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Icon } from '@/components/ui';
import { Trend } from '@/components/DashCharts';
import DetailStack from '@/components/DetailStack';
import { Card, Kpi, LinkPager, LinkTabs, ShareBar, StatHead, TableSearch } from '@/components/StatParts';
import { demoViewsDetail } from '@/lib/dashboard-demo';
import { assetUrl, fmtDate } from '@/lib/format';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { can } from '@/lib/roles';
import { addDays, bucketDays, CATS, fmt, isDemoUser, pickOption, STACK_TONES, sum, sumDays, viewsDetail, withQuery } from '@/lib/stats';
import { tashkentDay } from '@/lib/views';
import '../../../../dashboard.css';

export const metadata = { title: 'Ko‘rishlar statistikasi' };
export const dynamic = 'force-dynamic';

const PATH = '/admin/statistika/korishlar';
const PERIODS = ['7', '28', '90'];
const SIZE = 25;

export default async function ViewsDetailPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!can(user, 'content')) redirect('/admin');
  const sp = await searchParams;
  const davr = pickOption(sp.davr, PERIODS, '7');
  const cat = pickOption(sp.cat, CATS.map((c) => c.id), '');
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const params = { davr, cat, q };

  const days = Number(davr);
  const today = tashkentDay();
  const from = addDays(today, -(days - 1));
  const prevTo = addDays(from, -1);
  const prevFrom = addDays(prevTo, -(days - 1));

  const db = getDb();
  const demo = isDemoUser(user);
  const { byDay, items } = demo
    ? demoViewsDetail({ today, from, to: today, prevFrom, prevTo, news: db.prepare("SELECT id, title, type, date, image FROM news WHERE status = 'published' ORDER BY date DESC, id DESC").all() })
    : viewsDetail(db, { from, to: today, prevFrom });

  const totalOf = (start, end, i) => sumDays(byDay, start, end, (v) => v[i]);
  const cur = CATS.map((_, i) => totalOf(from, today, i));
  const prev = CATS.map((_, i) => totalOf(prevFrom, prevTo, i));
  const total = sum(cur);
  const prevLabel = `oldingi ${days} kunga nisbatan`;
  const catIndex = CATS.findIndex((c) => c.id === cat);

  const allSeries = CATS.map((c, i) => ({ ...c, tone: STACK_TONES[i] }));
  const series = catIndex >= 0 ? [allSeries[catIndex]] : allSeries;
  const indexes = catIndex >= 0 ? [catIndex] : CATS.map((_, i) => i);
  const columns = bucketDays(from, today).map((b) => ({ ...b, parts: indexes.map((i) => totalOf(b.from, b.to, i)) }));

  const needle = q.toLocaleLowerCase('uz');
  const filtered = items.filter((it) => (!cat || it.cat === cat) && (!needle || it.title.toLocaleLowerCase('uz').includes(needle)));
  const pages = Math.max(1, Math.ceil(filtered.length / SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(sp.page, 10) || 1));
  const visible = filtered.slice((page - 1) * SIZE, page * SIZE);
  const shareBase = catIndex >= 0 ? cur[catIndex] : total;

  return (
    <div className="f-wrap">
      <StatHead title="Ko‘rishlar" desc={`${fmtDate(from)} – ${fmtDate(today)}. Bir kishining sahifani kun davomida qayta ochishi bitta ko‘rish hisoblanadi.`} demo={demo}>
        <LinkTabs label="Davr" items={PERIODS.map((d) => ({ label: `${d} kun`, href: withQuery(PATH, params, { davr: d, page: '' }), active: d === davr }))} />
      </StatHead>

      <div className="s-kpis">
        <Kpi label="Jami ko‘rishlar" value={fmt(total)} trend={<Trend cur={total} prev={sum(prev)} suffix={prevLabel} />} href={withQuery(PATH, params, { cat: '', page: '' })} active={!cat} />
        {CATS.map((c, i) => (
          <Kpi key={c.id} label={c.label} tone={STACK_TONES[i]} value={fmt(cur[i])}
            trend={<Trend cur={cur[i]} prev={prev[i]} suffix={prevLabel} />}
            sub={`Jamining ${total ? Math.round((cur[i] / total) * 100) : 0}%`}
            href={withQuery(PATH, params, { cat: c.id, page: '' })} active={cat === c.id} />
        ))}
      </div>

      <Card icon="chart" tone="violet" title={days > 31 ? 'Haftalar bo‘yicha' : 'Kunlar bo‘yicha'}>
        {total || sum(prev)
          ? <DetailStack key={`${davr}-${cat}`} columns={columns} series={series} />
          : <p className="f-empty">Bu davrda ko‘rishlar yozilmagan. Saytda yangilik yoki e’lon ochilganda shu yerda ko‘rinadi.</p>}
        {total > 0 && (
          <details className="s-details">
            <summary>Aniq sonlar jadvali</summary>
            <div className="a-tablewrap">
              <table className="s-table">
                <thead>
                  <tr>
                    <th>{days > 31 ? 'Hafta' : 'Sana'}</th>
                    {series.map((s) => <th key={s.id} className="s-num">{s.label}</th>)}
                    {series.length > 1 && <th className="s-num">Jami</th>}
                  </tr>
                </thead>
                <tbody>
                  {[...columns].reverse().map((c) => (
                    <tr key={c.from}>
                      <td>{c.title}</td>
                      {c.parts.map((v, i) => <td key={series[i].id} className="s-num">{fmt(v)}</td>)}
                      {series.length > 1 && <td className="s-num"><b>{fmt(sum(c.parts))}</b></td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </Card>

      <Card id="materiallar" icon="eye" tone="pink" title="Materiallar bo‘yicha">
        <div className="s-toolbar">
          <TableSearch action={PATH} hidden={{ davr, cat }} value={q} placeholder="Sarlavha bo‘yicha izlash" />
          <span className="s-count">{fmt(filtered.length)} ta material</span>
        </div>
        {visible.length ? (
          <div className="a-tablewrap">
            <table className="s-table">
              <thead>
                <tr>
                  <th className="s-rank">№</th>
                  <th>Material</th>
                  <th>Turi</th>
                  <th>Sana</th>
                  <th className="s-num">Ko‘rishlar</th>
                  <th className="s-sharecol">Ulushi</th>
                  <th className="s-num">Oldingi davr</th>
                  <th className="s-num">O‘zgarish</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((it, i) => (
                  <tr key={it.key}>
                    <td className="s-rank">{(page - 1) * SIZE + i + 1}</td>
                    <td>
                      <div className="s-title">
                        {it.image
                          ? <img src={assetUrl(it.image)} alt="" width={32} height={32} loading="lazy" />
                          : <span className="s-title__empty"><Icon name={it.label === 'Himoya' ? 'file' : 'news'} /></span>}
                        {it.href ? <Link href={it.href}>{it.title}</Link> : <span>{it.title}</span>}
                      </div>
                    </td>
                    <td className="s-nowrap">{it.label}</td>
                    <td className="s-nowrap">{it.date ? fmtDate(it.date) : '—'}</td>
                    <td className="s-num"><b>{fmt(it.cur)}</b></td>
                    <td className="s-sharecol"><ShareBar value={it.cur} total={shareBase} tone={STACK_TONES[CATS.findIndex((c) => c.id === it.cat)]} showPct /></td>
                    <td className="s-num">{fmt(it.prev)}</td>
                    <td className="s-num"><Trend cur={it.cur} prev={it.prev} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="f-empty">{q ? `«${q}» bo‘yicha material topilmadi` : 'Bu davrda ko‘rilgan material yo‘q'}</p>}
        <LinkPager page={page} pages={pages} hrefOf={(p) => `${withQuery(PATH, params, { page: p > 1 ? p : '' })}#materiallar`} />
      </Card>
    </div>
  );
}
