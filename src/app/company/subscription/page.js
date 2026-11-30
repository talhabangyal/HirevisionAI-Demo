import { CompanyLayout, SubscriptionView } from '@/components/company';

export const metadata = {
  title: 'Subscription & Licensing – HireVision AI',
  description: 'Manage your active enterprise subscription, AI interview capacity, product modules, and invoices.',
};

export default function SubscriptionPage() {
  return (
    <CompanyLayout searchPlaceholder="Search Invoices, Quotas, Products...">
      <SubscriptionView />
    </CompanyLayout>
  );
}
