import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { can } from '@/lib/roles';
import ExpertsClient from './ExpertsClient';

export const metadata = { title: 'Ekspertlik arizalari' };
export const dynamic = 'force-dynamic';

export default async function ExpertsPage() {
  // Administrator va Super administrator
  if (!can(await getCurrentUser(), 'experts')) redirect('/admin');
  return <Suspense><ExpertsClient /></Suspense>;
}
