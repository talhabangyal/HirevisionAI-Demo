import { redirect } from 'next/navigation';
import { getAuthSession } from '@/components/db';
import { InterviewPortal } from '@/components/interview';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Proctored Interview Session – HireVision AI',
  description: 'Secure fullscreen proctored candidate interview room.',
};

export default async function CandidateInterviewByIdPage({ params, searchParams }) {
  const session = await getAuthSession();
  const { id } = await params;
  const sp = await searchParams;
  const token = typeof sp?.token === 'string' ? sp.token : '';

  if (!session) {
    const qs = new URLSearchParams({ mode: 'interview', reason: 'auth_required', code: id });
    if (token) qs.set('token', token);
    redirect(`/auth/login?${qs.toString()}`);
  }

  return <InterviewPortal initialCode={id} initialToken={token} />;
}
