import MarketingLayout from '@/components/common/MarketingLayout';
import { AboutView } from '@/components/pages';

export const metadata = {
  title: 'About Us – HireVision AI',
  description: 'Learn about HireVision AI: our mission, autonomous video & voice interview technology, leadership, and enterprise talent hiring impact.',
};

export default function AboutPage() {
  return (
    <MarketingLayout>
      <AboutView />
    </MarketingLayout>
  );
}
