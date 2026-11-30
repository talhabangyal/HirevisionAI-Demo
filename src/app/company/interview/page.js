import { CompanyLayout, InterviewView } from '@/components/company';

export const metadata = {
  title: 'AI Interview Management – HireVision AI',
  description: 'Manage running, pending, and completed AI video and voice interviews, configure complexity and duration, and schedule new interview sessions.',
};

export default function InterviewPage() {
  return (
    <CompanyLayout searchPlaceholder="Search Interview, Candidate, Role, ID...">
      <InterviewView />
    </CompanyLayout>
  );
}
