import { CandidateLoginForm } from '@/components/interview';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Candidate Interview Login – HireVision AI',
  description: 'Sign in with your candidate email and password to access your scheduled proctored AI interview.',
};

export default async function CandidateInterviewLoginPage({ searchParams }) {
  const sp = await searchParams;
  const initialCode = typeof sp?.code === 'string' ? sp.code : '';
  const initialToken = typeof sp?.token === 'string' ? sp.token : '';
  const rawNext = typeof sp?.next === 'string' ? sp.next : '';
  const initialNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '';
  const authRequired = sp?.reason === 'auth_required';

  return (
    <CandidateLoginForm
      initialCode={initialCode}
      initialToken={initialToken}
      initialNext={initialNext}
      authRequired={authRequired}
    />
  );
}
