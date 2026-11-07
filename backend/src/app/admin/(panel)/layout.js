import { redirect } from 'next/navigation';
import AdminShell from '@/components/AdminShell';
import PasswordRequired from '@/components/PasswordRequired';
import TwoFactorRequired from '@/components/TwoFactorRequired';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { can } from '@/lib/roles';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');
  const setup = user.mustChangePassword ? <PasswordRequired /> : user.mustSetupTwoFactor ? <TwoFactorRequired /> : null;
  const newAppeals = can(user, 'appeals') && !setup
    ? getDb().prepare("SELECT COUNT(*) c FROM appeals WHERE status = 'new'").get().c
    : 0;
  return (
    <AdminShell user={user} siteUrl={process.env.SITE_URL || 'http://localhost:5173'} newAppeals={newAppeals}>
      {setup ?? children}
    </AdminShell>
  );
}
