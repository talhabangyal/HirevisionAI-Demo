import { CompanyLayout, ProfileView } from '@/components/company';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Company Profile & Settings – HireVision AI',
  description: 'Manage company administrator profile, credentials, and organization settings.',
};

export default function ProfilePage() {
  return (
    <CompanyLayout searchPlaceholder="Search Profile, Settings, Credentials...">
      <ProfileView />
    </CompanyLayout>
  );
}
