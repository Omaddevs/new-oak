import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import LoginForm from './LoginForm';

export const metadata = { title: 'Tizimga kirish' };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/admin');
  const showDemo = process.env.NODE_ENV !== 'production' || process.env.SHOW_DEMO_LOGIN === '1';
  return <LoginForm showDemo={showDemo} />;
}
