import { redirect } from 'next/navigation';
import AdminShell from '@/components/AdminShell';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { can } from '@/lib/roles';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');
  const newAppeals = can(user, 'appeals')
    ? getDb().prepare("SELECT COUNT(*) c FROM appeals WHERE status = 'new'").get().c
    : 0;
  return (
    <AdminShell user={user} siteUrl={process.env.SITE_URL || 'http://localhost:5173'} newAppeals={newAppeals}>
      {children}
    </AdminShell>
  );
}
