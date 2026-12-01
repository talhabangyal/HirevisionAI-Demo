import { CompanyLayout, ProfileView } from '@/components/company';
import { getAuthSession, sanitizeUser } from '@/components/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Company Profile & Settings – HireVision AI',
  description: 'Manage company administrator profile, credentials, and organization settings.',
};

export default async function ProfilePage() {
  const session = await getAuthSession();
  const initialPersonal = session?.user ? sanitizeUser(session.user) : null;
  const initialCompany = session?.company || null;

  return (
    <CompanyLayout searchPlaceholder="Search Profile, Settings, Credentials...">
      <ProfileView
        initialPersonal={initialPersonal}
        initialCompany={initialCompany}
      />
    </CompanyLayout>
  );
}
