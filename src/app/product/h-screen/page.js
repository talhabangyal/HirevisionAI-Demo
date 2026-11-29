import MarketingLayout from '@/components/common/MarketingLayout';
import { HScreenView } from '@/components/product';

export const metadata = {
  title: 'H-SCREEN: Deep AI Resume Intelligence & Skill Matching – HireVision AI',
  description: 'AI resume parsing and semantic skill matching that goes beyond keywords. Ingest 10,000+ CVs/hr with blind demographic anonymization.',
};

export default function HScreenPage() {
  return (
    <MarketingLayout>
      <HScreenView />
    </MarketingLayout>
  );
}
