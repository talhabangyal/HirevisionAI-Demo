import { InterviewPortal } from '@/components/interview';

export const metadata = {
  title: 'Proctored Interview Session – HireVision AI',
  description: 'Secure fullscreen proctored candidate interview room.',
};

export default async function CandidateInterviewByIdPage({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const token = sp?.token || '';

  return <InterviewPortal initialCode={id} initialToken={token} />;
}
