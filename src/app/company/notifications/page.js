import { CompanyLayout, NotificationsView } from '@/components/company';

export const metadata = {
  title: 'Notifications – HireVision AI',
  description: 'View all candidate evaluation updates, automated AI interview alerts, and proctoring notifications.',
};

export default function NotificationsPage() {
  return (
    <CompanyLayout searchPlaceholder="Search Notifications & Alerts...">
      <NotificationsView />
    </CompanyLayout>
  );
}
