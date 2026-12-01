import { InterviewPortal } from '@/components/interview';

export const metadata = {
  title: 'Candidate Interview Room – HireVision AI',
  description: 'Proctored AI video, audio, and written candidate interview portal with identity verification, 360-degree room scan, and fullscreen lockdown.',
};

export default async function CandidateInterviewPage({ searchParams }) {
  const sp = await searchParams;
  const code = sp?.code || '';
  const token = sp?.token || '';

  return <InterviewPortal initialCode={code} initialToken={token} />;
}
