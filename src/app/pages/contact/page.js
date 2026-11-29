import MarketingLayout from '@/components/common/MarketingLayout';
import { ContactView } from '@/components/pages';

export const metadata = {
  title: 'Contact Us – HireVision AI',
  description: 'Connect with HireVision AI enterprise talent specialists. Schedule an enterprise demo, request API docs, or reach our San Francisco headquarters.',
};

export default function ContactPage() {
  return (
    <MarketingLayout>
      <ContactView />
    </MarketingLayout>
  );
}
