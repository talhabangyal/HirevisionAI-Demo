import { CompanyLayout, DashboardView } from '@/components/company';

export const metadata = {
  title: 'Company Dashboard – HireVision AI',
  description: 'Enterprise talent intelligence dashboard to track automated AI video interviews, assessments, and candidate pipelines.',
};

export default function CompanyDashboardPage() {
  return (
    <CompanyLayout searchPlaceholder="Search Task, Candidate, Meeting...">
      <DashboardView />
    </CompanyLayout>
  );
}
