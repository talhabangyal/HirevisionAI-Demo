import MarketingLayout from '@/components/common/MarketingLayout';
import { SecurityComplianceView } from '@/components/policies';

export const metadata = {
  title: 'Security & Compliance Architecture – HireVision AI',
  description: 'Enterprise defense in depth: SOC 2 Type II, ISO/IEC 27001, NYC Local Law 144 bias audits, TLS 1.3 / AES-256 encryption, and zero public model training.',
};

export default function SecurityCompliancePage() {
  return (
    <MarketingLayout>
      <SecurityComplianceView />
    </MarketingLayout>
  );
}
