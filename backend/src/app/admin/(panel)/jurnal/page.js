'use client';

import { useState } from 'react';
import { LoadState, PageHead, Pagination, SearchBox, useDebounced, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';

const SIZE = 30;
const ACTION = { login_failed: 'Kirish xatosi', create: 'Qo‘shdi', update: 'O‘zgartirdi', delete: 'O‘chirdi', restore: 'Tikladi', export: 'Yuklab oldi', login: 'Kirdi', password: 'Parol' };
const ENTITY = { news: 'Yangilik', press: 'Matbuot', media: 'Mediateka', page: 'Sahifa', settings: 'Sozlama', appeal: 'Murojaat', file: 'Fayl', user: 'Foydalanuvchi', session: 'Kirish' };

export default function AuditPage() {
  const [q, setQ] = useState('');
  const [entity, setEntity] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useLoad(`/audit?${new URLSearchParams({ page, size: SIZE, ...(dq && { q: dq }), ...(entity && { entity }) })}`);

  return (
    <>
      <PageHead title="Amallar jurnali" desc="Kim, qachon va nimani o‘zgartirgani" />
      <section className="a-card">
        <div className="a-toolbar">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Foydalanuvchi yoki tavsif bo‘yicha" />
          <select value={entity} onChange={(e) => { setEntity(e.target.value); setPage(1); }} aria-label="Bo‘lim bo‘yicha">
            <option value="">Barcha bo‘limlar</option>
            {Object.entries(ENTITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {data && <span className="a-toolbar__count">Jami: {data.total}</span>}
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length} emptyText="Yozuvlar yo‘q">
          <div className="a-tablewrap">
            <table className="a-table">
              <thead><tr><th>Vaqt</th><th>Foydalanuvchi</th><th>Amal</th><th>Bo‘lim</th><th>Tavsif</th></tr></thead>
              <tbody>
                {data?.items.map((l) => (
                  <tr key={l.id}>
                    <td className="a-table__nowrap">{fmtDateTime(l.created_at)}</td>
                    <td className="a-table__nowrap">{l.user_name ?? 'Tizim'}</td>
                    <td className="a-table__nowrap">{ACTION[l.action] ?? l.action}</td>
                    <td className="a-table__nowrap">{ENTITY[l.entity] ?? l.entity}</td>
                    <td>{l.summary ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} size={SIZE} total={data?.total ?? 0} onChange={setPage} />
        </LoadState>
      </section>
    </>
  );
}
