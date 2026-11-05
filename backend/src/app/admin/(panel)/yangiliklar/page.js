'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Icon, LoadState, PageHead, Pagination, SearchBox, StatusBadge, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { assetUrl, fmtDate } from '@/lib/format';

const SIZE = 15;

export default function NewsListPage() {
  const { toast, confirm } = useFeedback();
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  // Boshqaruv panelidagi qidiruv qatoridan kelgan so'rov (?q=...)
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('q');
    if (fromUrl) setQ(fromUrl);
  }, []);
  const dq = useDebounced(q);
  const params = new URLSearchParams({ page, size: SIZE, ...(dq && { q: dq }), ...(type && { type }), ...(status && { status }) });
  const { data, loading, error, reload } = useLoad(`/news?${params}`);

  const filter = (setter) => (e) => { setter(e.target.value); setPage(1); };

  const remove = async (n) => {
    const ok = await confirm({ title: 'Yozuvni o‘chirish', text: `“${n.title}” butunlay o‘chiriladi va saytdan yo‘qoladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/news/${n.id}`, { method: 'DELETE' });
      toast('Yozuv o‘chirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <PageHead title="Yangiliklar va e’lonlar" desc="Saytdagi “Yangiliklar” bo‘limi va bosh sahifa bloki shu yerdan boshqariladi">
        <Link href="/admin/yangiliklar/yangi" className="a-btn"><Icon name="plus" />Yangi yozuv</Link>
      </PageHead>

      <section className="a-card">
        <div className="a-toolbar">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Sarlavha yoki matn bo‘yicha qidirish" />
          <select value={type} onChange={filter(setType)} aria-label="Turi bo‘yicha">
            <option value="">Barcha turlar</option>
            <option value="yangilik">Yangiliklar</option>
            <option value="elon">E’lonlar</option>
          </select>
          <select value={status} onChange={filter(setStatus)} aria-label="Holati bo‘yicha">
            <option value="">Barcha holatlar</option>
            <option value="published">E’lon qilingan</option>
            <option value="draft">Qoralama</option>
          </select>
          {data && <span className="a-toolbar__count">Jami: {data.total}</span>}
        </div>

        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length}>
          <div className="a-tablewrap">
            <table className="a-table">
              <thead>
                <tr><th className="a-hide-sm">Rasm</th><th>Sarlavha</th><th>Sana</th><th className="a-hide-sm">Holat</th><th /></tr>
              </thead>
              <tbody>
                {data?.items.map((n) => (
                  <tr key={n.id}>
                    <td className="a-hide-sm">
                      {n.image ? <img className="a-thumb" src={assetUrl(n.image)} alt="" loading="lazy" /> : <span className="a-thumb a-thumb--empty"><Icon name="image" /></span>}
                    </td>
                    <td>
                      <Link href={`/admin/yangiliklar/${n.id}`} className="a-table__title a-clamp">{n.title}</Link>
                      <span className="a-table__sub">{n.type === 'elon' ? 'E’lon' : 'Yangilik'}</span>
                    </td>
                    <td className="a-table__nowrap">{fmtDate(n.date)}</td>
                    <td className="a-hide-sm"><StatusBadge status={n.status} /></td>
                    <td className="a-table__actions">
                      <Link href={`/admin/yangiliklar/${n.id}`} className="a-iconbtn" aria-label="Tahrirlash"><Icon name="edit" /></Link>
                      <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(n)} aria-label="O‘chirish"><Icon name="trash" /></button>
                    </td>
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
