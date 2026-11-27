import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { can } from '@/lib/roles';
import ReportClient from './ReportClient';

export const metadata = { title: 'Korrupsiya xabari' };
export const dynamic = 'force-dynamic';

export default async function ReportPage({ params }) {
  if (!can(await getCurrentUser(), 'corruption')) redirect('/admin');
  const { id } = await params;
  return <ReportClient id={id} />;
}
