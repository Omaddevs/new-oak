// Excel (.xlsx) eksport: ekspertlik arizalari — har bir anketa maydoni alohida katakda
import { audit } from '@/lib/audit';
import { exportTable } from '@/lib/experts';
import { STATUS } from '@/lib/expert-meta';
import { adminRoute } from '@/lib/http';
import { buildXlsx } from '@/lib/xlsx';

export const GET = adminRoute('experts', async ({ req, user }) => {
  const status = new URL(req.url).searchParams.get('status') ?? '';
  const { columns, rows } = exportTable({ status });
  audit(user, 'export', 'expert', null, `${rows.length} ta ekspertlik arizasi Excel`);
  const file = buildXlsx({ sheet: 'Ekspertlar', columns, rows });
  const day = new Date().toISOString().slice(0, 10);
  const suffix = STATUS[status] ? `-${status}` : '';
  return new Response(file, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="ekspert-arizalari${suffix}-${day}.xlsx"`,
      'Content-Length': String(file.length),
      'Cache-Control': 'no-store',
    },
  });
});
