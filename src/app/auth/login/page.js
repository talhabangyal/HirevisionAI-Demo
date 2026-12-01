import { AuthLayout, LoginForm } from '@/components/auth';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Log In – HireVision AI',
  description: 'Sign in to HireVision AI with your authorized Admin, Company, Reviewer, or Candidate credentials.',
};

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  const rawNext = typeof sp?.next === 'string' ? sp.next : '';
  const initialNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '';
  const initialCode = typeof sp?.code === 'string' ? sp.code : '';
  const initialToken = typeof sp?.token === 'string' ? sp.token : '';
  const authRequired = sp?.reason === 'auth_required';
  const isInterviewMode =
    sp?.mode === 'interview' ||
    Boolean(initialCode) ||
    initialNext === '/interview' ||
    initialNext.startsWith('/interview/');

  return (
    <AuthLayout>
      <LoginForm
        initialNext={initialNext}
        initialCode={initialCode}
        initialToken={initialToken}
        authRequired={authRequired}
        isInterviewMode={isInterviewMode}
      />
    </AuthLayout>
  );
}
