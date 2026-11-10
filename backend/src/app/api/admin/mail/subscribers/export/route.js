import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute } from '@/lib/http';
import { subscriberFilter } from '@/lib/newsletter';

const COLUMNS = [['email', 'E-mail'], ['status', 'Holat'], ['lang', 'Til'], ['created_at', 'Yozilgan'], ['confirmed_at', 'Tasdiqlangan'], ['unsubscribed_at', 'Çiqib ketgan']];
const STATUS = { active: 'Faol', pending: 'Tasdiqlanmagan', unsubscribed: 'Çiqib ketgan' };

/** Excel formula sifatida ishga tushmasin */
const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export const GET = adminRoute('settings', async ({ req, user }) => {
  const { clause, args } = subscriberFilter(new URL(req.url).searchParams);
  const rows = getDb().prepare(`SELECT * FROM subscribers ${clause} ORDER BY id DESC`).all(...args);
  audit(user, 'export', 'subscriber', null, `${rows.length} ta obunaçi CSV`);
  const csv = [
    COLUMNS.map(([, h]) => cell(h)).join(';'),
    ...rows.map((r) => COLUMNS.map(([k]) => cell(k === 'status' ? STATUS[r.status] : r[k])).join(';')),
  ].join('\r\n');
  return new Response(`﻿${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="obunacilar.csv"',
      'Cache-Control': 'no-store',
    },
  });
});
