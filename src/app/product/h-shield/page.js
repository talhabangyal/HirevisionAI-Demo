import MarketingLayout from '@/components/common/MarketingLayout';
import { HShieldView } from '@/components/product';

export const metadata = {
  title: 'H-SHIELD: AI Anti-Cheat Proctoring & Identity Verification – HireVision AI',
  description: 'Multimodal anti-cheat proctoring, webcam gaze tracking, and biometric identity verification safeguarding your enterprise hiring bar.',
};

export default function HShieldPage() {
  return (
    <MarketingLayout>
      <HShieldView />
    </MarketingLayout>
  );
}
