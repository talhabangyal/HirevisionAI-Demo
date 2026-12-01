import { redirect } from 'next/navigation';
import { getAuthSession } from '@/components/db';
import { InterviewPortal } from '@/components/interview';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Candidate Interview Room – HireVision AI',
  description: 'Proctored AI video, audio, and written candidate interview portal with identity verification, 360-degree room scan, and fullscreen lockdown.',
};

export default async function CandidateInterviewPage({ searchParams }) {
  const session = await getAuthSession();
  const sp = await searchParams;
  const code = typeof sp?.code === 'string' ? sp.code : '';
  const token = typeof sp?.token === 'string' ? sp.token : '';

  if (!session) {
    const qs = new URLSearchParams({ mode: 'interview', reason: 'auth_required' });
    if (code) qs.set('code', code);
    if (token) qs.set('token', token);
    redirect(`/auth/login?${qs.toString()}`);
  }

  return <InterviewPortal initialCode={code} initialToken={token} />;
}
