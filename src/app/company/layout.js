import { redirect } from 'next/navigation';
import { getAuthSession } from '@/components/db';

export const dynamic = 'force-dynamic';

export default async function CompanyProtectedLayout({ children }) {
  // Full backend JWT verification + active PostgreSQL user check
  const session = await getAuthSession();

  if (!session) {
    redirect('/auth/login?next=/company/dashboard&reason=auth_required');
  }

  // Only ADMIN, COMPANY, and REVIEWER roles can access the Company Panel
  if (!['ADMIN', 'COMPANY', 'REVIEWER'].includes(session.role)) {
    redirect('/interview');
  }

  return children;
}
