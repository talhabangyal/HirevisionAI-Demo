import { CompanyLayout, CandidateView } from '@/components/company';

export const metadata = {
  title: 'Candidate Directory – HireVision AI',
  description: 'Manage candidates, upload CSV rosters, configure auto-disable retention schedules, and track automated evaluations.',
};

export default function CandidatePage() {
  return (
    <CompanyLayout searchPlaceholder="Search Candidate Name, Email, or ID...">
      <CandidateView />
    </CompanyLayout>
  );
}
