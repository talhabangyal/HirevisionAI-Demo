import { redirect } from 'next/navigation';
import { getAuthSession } from '@/components/db';

export const dynamic = 'force-dynamic';

export default async function InterviewProtectedLayout({ children }) {
  // Full backend JWT verification + active PostgreSQL user check
  const session = await getAuthSession();

  if (!session) {
    redirect('/auth/login?next=/interview&reason=auth_required');
  }

  return children;
}
