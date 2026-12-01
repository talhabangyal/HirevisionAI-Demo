import { CompanyLayout, SettingsView } from '@/components/company';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Workspace & Security Settings – HireVision AI',
  description: 'Manage account security, password rotation, billing metadata, and proctoring defaults.',
};

export default function CompanySettingsPage() {
  return (
    <CompanyLayout searchPlaceholder="Search Security, Billing, Settings...">
      <SettingsView />
    </CompanyLayout>
  );
}
