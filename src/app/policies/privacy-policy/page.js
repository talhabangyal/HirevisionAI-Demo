import MarketingLayout from '@/components/common/MarketingLayout';
import { PrivacyPolicyView } from '@/components/policies';

export const metadata = {
  title: 'Privacy Policy – HireVision AI',
  description: 'HireVision AI Privacy Policy: our commitment to candidate data protection, biometric data minimization, GDPR & CCPA rights, and zero public model training.',
};

export default function PrivacyPolicyPage() {
  return (
    <MarketingLayout>
      <PrivacyPolicyView />
    </MarketingLayout>
  );
}
