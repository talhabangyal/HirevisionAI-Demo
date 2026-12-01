import { redirect } from 'next/navigation';
import { getAuthSession, sanitizeUser } from '@/components/db';
import { CompanySessionProvider } from '@/components/company/CompanySessionContext';

export const dynamic = 'force-dynamic';

export default async function CompanyProtectedLayout({ children }) {
  // Full backend JWT verification + active PostgreSQL user & company check (1 DB query)
  const session = await getAuthSession(null, { includeCompany: true, includeProfiles: false });

  if (!session) {
    redirect('/auth/login?next=/company/dashboard&reason=auth_required');
  }

  // Only ADMIN, COMPANY, and REVIEWER roles can access the Company Panel
  if (!['ADMIN', 'COMPANY', 'REVIEWER'].includes(session.role)) {
    redirect('/interview');
  }

  const safeUser = sanitizeUser(session.user);
  const initialUser = safeUser
    ? {
        ...safeUser,
        createdAt:
          safeUser.createdAt instanceof Date
            ? safeUser.createdAt.toISOString()
            : safeUser.createdAt || null,
      }
    : null;

  return (
    <CompanySessionProvider initialUser={initialUser} initialCompany={session.company || null}>
      {children}
    </CompanySessionProvider>
  );
}
