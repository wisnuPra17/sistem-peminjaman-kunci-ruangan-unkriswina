import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import AppShell from '@/components/layout/AppShell';

export default async function AdminLayout({ children }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }
  if (session.user.accountType !== 'ADMIN') {
    redirect('/dashboard');
  }
  return <AppShell user={session.user}>{children}</AppShell>;
}
