'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import PageJump from '@/components/PageJump';
import { Icon, LoadState, PageHead, SearchBox, useDebounced, useLoad } from '@/components/ui';
import { DEGREE, DEGREES, EVAL_LEVEL, EVAL_LEVELS, SCIENCE_FIELD, SCIENCE_FIELDS, STATUSES, TITLE } from '@/lib/expert-meta';
import { fmtDateTime } from '@/lib/format';
import { ExpertStatus } from './shared';
import './ekspertlar.css';

const SIZE = 20;
const num = (n) => (n ?? 0).toLocaleString('ru-RU').replace(/ /g, ' ');

export default function ExpertsClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const status = sp.get('status') ?? '';
  const field = sp.get('field') ?? '';
  const degree = sp.get('degree') ?? '';
  const level = sp.get('level') ?? '';
  const page = Math.max(1, Number(sp.get('page')) || 1);
  const [q, setQ] = useState(sp.get('q') ?? '');
  const dq = useDebounced(q, 350);

  const setParam = (patch) => {
    const p = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) { if (v) p.set(k, v); else p.delete(k); }
    if (!('page' in patch)) p.delete('page');
    router.replace(`/admin/ekspertlar${p.size ? `?${p}` : ''}`, { scroll: false });
  };
  useEffect(() => { if (dq !== (sp.get('q') ?? '')) setParam({ q: dq }); }, [dq]); // eslint-disable-line react-hooks/exhaustive-deps

  const query = new URLSearchParams({ page: String(page), size: String(SIZE) });
  for (const [k, v] of Object.entries({ status, field, degree, level, q: sp.get('q') ?? '' })) if (v) query.set(k, v);
  const { data, loading, error, reload } = useLoad(`/experts?${query}`);
  const counts = data?.counts ?? {};
  const all = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="ex">
      <PageHead title="Ekspertlik arizalari" desc="Ilmiy ekspertlar milliy reyestriga kiriş uçun saytdan kelgan arizalar">
        <a className="a-btn a-btn--ghost" href={`/api/admin/experts/export${status ? `?status=${status}` : ''}`}><Icon name="download" />Excel yuklab oliş</a>
      </PageHead>

      <div className="ex-kpis">
        <button type="button" className={`ex-kpi${!status ? ' is-on' : ''}`} onClick={() => setParam({ status: '' })}>
          <span className="ex-kpi__ic ex-kpi__ic--navy"><Icon name="award" /></span>
          <span>Jami arizalar</span><b>{num(all)}</b>
        </button>
        {STATUSES.map((s) => (
          <button key={s.value} type="button" className={`ex-kpi${status === s.value ? ' is-on' : ''}`} onClick={() => setParam({ status: status === s.value ? '' : s.value })}>
            <span className={`ex-kpi__ic ex-kpi__ic--${s.tone}`}><Icon name={s.icon} /></span>
            <span>{s.label}</span><b>{num(counts[s.value])}</b>
          </button>
        ))}
      </div>

      <section className="a-card">
        <div className="a-toolbar">
          <SearchBox value={q} onChange={setQ} placeholder="F.I.Ş., raqam, e-mail, taşkilot, kalit söz" />
          <select value={field} onChange={(e) => setParam({ field: e.target.value })} aria-label="Fan sohasi">
            <option value="">Barça fan sohalari</option>
            {SCIENCE_FIELDS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <select value={degree} onChange={(e) => setParam({ degree: e.target.value })} aria-label="Ilmiy daraja">
            <option value="">Har qanday daraja</option>
            {DEGREES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <select value={level} onChange={(e) => setParam({ level: e.target.value })} aria-label="Baholay oladi">
            <option value="">PhD va DSc</option>
            {EVAL_LEVELS.filter((l) => l.value !== 'both').map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <span className="a-toolbar__count">{data ? `${num(data.total)} ta` : ''}</span>
        </div>

        <LoadState loading={loading} error={error} empty={!data?.items?.length} emptyText="Arizalar topilmadi" onRetry={reload}>
          <div className="a-tablewrap">
            <table className="a-table ex-table">
              <thead>
                <tr>
                  <th>Ariza beruvçi</th>
                  <th>Ilmiy daraja / unvon</th>
                  <th>Ixtisoslik</th>
                  <th>Baholay oladi</th>
                  <th>H-index</th>
                  <th>Holat</th>
                  <th>Sana</th>
                </tr>
              </thead>
              <tbody>
                {data?.items?.map((r) => (
                  <tr key={r.id} className={r.unread ? 'is-unread' : ''}>
                    <td>
                      <Link href={`/admin/ekspertlar/${r.id}`} className="a-table__title">{r.name}</Link>
                      <span className="a-table__sub">{r.ref} · {r.org}</span>
                    </td>
                    <td className="a-table__nowrap">
                      {DEGREE[r.degree]?.label ?? '—'}
                      <span className="a-table__sub">{TITLE[r.title]?.label ?? ''}</span>
                    </td>
                    <td>
                      <span className="ex-spec">{r.specialty}</span>
                      <span className="a-table__sub">{SCIENCE_FIELD[r.field]?.label ?? ''}</span>
                    </td>
                    <td className="a-table__nowrap">{EVAL_LEVEL[r.evalLevel]?.label ?? '—'}</td>
                    <td>{r.hIndex ?? '—'}</td>
                    <td><ExpertStatus status={r.status} /></td>
                    <td className="a-table__nowrap">{fmtDateTime(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ex-pager">
            <PageJump page={page} pages={Math.ceil((data?.total ?? 0) / SIZE)} onChange={(n) => setParam({ page: String(n) })} />
          </div>
        </LoadState>
      </section>
    </div>
  );
}
