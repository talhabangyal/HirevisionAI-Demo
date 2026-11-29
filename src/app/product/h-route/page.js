import MarketingLayout from '@/components/common/MarketingLayout';
import { HRouteView } from '@/components/product';

export const metadata = {
  title: 'H-ROUTE: Automated Candidate Scoring & ATS Routing – HireVision AI',
  description: 'Automated candidate scoring against custom rubrics with instant bi-directional ATS routing for Greenhouse, Workday, Lever, and Ashby.',
};

export default function HRoutePage() {
  return (
    <MarketingLayout>
      <HRouteView />
    </MarketingLayout>
  );
}
