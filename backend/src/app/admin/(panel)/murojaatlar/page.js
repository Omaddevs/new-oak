import { Suspense } from 'react';
import AppealsClient from './AppealsClient';

export const metadata = { title: 'Murojaatlar' };

export default function AppealsPage() {
  return <Suspense><AppealsClient /></Suspense>;
}
