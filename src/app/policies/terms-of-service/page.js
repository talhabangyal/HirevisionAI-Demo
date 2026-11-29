import MarketingLayout from '@/components/common/MarketingLayout';
import { TermsOfServiceView } from '@/components/policies';

export const metadata = {
  title: 'Terms of Service – HireVision AI',
  description: 'HireVision AI Terms of Service: Master Services Agreement governing enterprise subscriptions, candidate notice compliance, SLA commitments, and acceptable use.',
};

export default function TermsOfServicePage() {
  return (
    <MarketingLayout>
      <TermsOfServiceView />
    </MarketingLayout>
  );
}
