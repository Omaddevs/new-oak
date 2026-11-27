import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { can } from '@/lib/roles';
import CorruptionClient from './CorruptionClient';

export const metadata = { title: 'Korrupsiya xabarlari' };
export const dynamic = 'force-dynamic';

export default async function CorruptionPage() {
  // Sahifa ham, API ham faqat Super administratorga
  if (!can(await getCurrentUser(), 'corruption')) redirect('/admin');
  return <Suspense><CorruptionClient /></Suspense>;
}
