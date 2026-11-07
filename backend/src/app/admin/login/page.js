import { redirect } from 'next/navigation';
import { demoAllowed, getCurrentUser } from '@/lib/auth';
import LoginForm from './LoginForm';

export const metadata = { title: 'Tizimga kirish' };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/admin');
  // Serverdan faqat ishlab chiqishda beriladi: production JS fayllariga parol tushmaydi
  const demo = demoAllowed() ? { phone: '+999 877353636', password: '123456' } : null;
  return <LoginForm demo={demo} />;
}
