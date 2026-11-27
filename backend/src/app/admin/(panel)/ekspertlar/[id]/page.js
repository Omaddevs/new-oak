import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { can } from '@/lib/roles';
import ExpertClient from './ExpertClient';

export const metadata = { title: 'Ekspertlik arizasi' };
export const dynamic = 'force-dynamic';

export default async function ExpertPage({ params }) {
  if (!can(await getCurrentUser(), 'experts')) redirect('/admin');
  const { id } = await params;
  return <ExpertClient id={id} />;
}
