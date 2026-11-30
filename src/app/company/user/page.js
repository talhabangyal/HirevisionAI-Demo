import { CompanyLayout, UserView } from '@/components/company';

export const metadata = {
  title: 'Company Reviewers & AI Verifiers – HireVision AI',
  description: 'Manage company employees who review candidate interviews, resolve AI model proctoring flags, and utilize subscription team seats.',
};

export default function UserPage() {
  return (
    <CompanyLayout searchPlaceholder="Search Reviewer, Role, Employee ID...">
      <UserView />
    </CompanyLayout>
  );
}
