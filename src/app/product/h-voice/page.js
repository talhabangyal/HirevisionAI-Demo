import MarketingLayout from '@/components/common/MarketingLayout';
import { HVoiceView } from '@/components/product';

export const metadata = {
  title: 'H-VOICE: Autonomous AI Voice Interview Screening – HireVision AI',
  description: 'Conduct low-latency conversational AI voice screening in 40+ languages. Adaptive questioning, acoustic scoring, and zero scheduling friction.',
};

export default function HVoicePage() {
  return (
    <MarketingLayout>
      <HVoiceView />
    </MarketingLayout>
  );
}
