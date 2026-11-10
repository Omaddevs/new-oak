import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { appealsFilter } from '@/lib/appeals-filter';
import { adminRoute } from '@/lib/http';

const COLUMNS = [
  ['id', 'ID'], ['created_at', 'Sana'], ['kind', 'Turi'], ['status', 'Holat'], ['person_type', 'Şaxs turi'],
  ['name', 'FIŞ'], ['phone', 'Telefon'], ['email', 'E-mail'], ['address', 'Manzil'], ['subject', 'Mavzu'],
  ['message', 'Matn'], ['note', 'Izoh'],
];

/** Excel formula sifatida ishga tushmasin: =, +, -, @ bilan boshlangan qiymatlar ekranlanadi */
const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export const GET = adminRoute('appeals', async ({ req, user }) => {
  const sp = new URL(req.url).searchParams;
  const { clause, args } = appealsFilter(sp);
  const rows = getDb().prepare(`SELECT * FROM appeals ${clause} ORDER BY id DESC`).all(...args);
  audit(user, 'export', 'appeal', null, `${rows.length} ta murojaat CSV`);
  const csv = [COLUMNS.map(([, h]) => cell(h)).join(';'), ...rows.map((r) => COLUMNS.map(([k]) => cell(r[k])).join(';'))].join('\r\n');
  return new Response(`﻿${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="murojaatlar.csv"',
      'Cache-Control': 'no-store',
    },
  });
});
