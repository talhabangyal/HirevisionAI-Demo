import MarketingLayout from '@/components/common/MarketingLayout';
import { FaqView } from '@/components/pages';

export const metadata = {
  title: 'Frequently Asked Questions – HireVision AI',
  description: 'Find answers about HireVision AI autonomous voice interviews, anti-cheat proctoring, ATS integrations, and enterprise privacy compliance.',
};

export default function FaqPage() {
  return (
    <MarketingLayout>
      <FaqView />
    </MarketingLayout>
  );
}
