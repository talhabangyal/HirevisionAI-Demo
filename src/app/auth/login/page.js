import { AuthLayout, LoginForm } from '@/components/auth';

export const metadata = {
  title: 'Log In – HireVision AI',
  description: 'Log in to your HireVision AI account to manage automated interviews, screen candidates, and view assessment scorecards.',
};

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  const rawNext = typeof sp?.next === 'string' ? sp.next : '';
  const initialNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '';
  const authRequired = sp?.reason === 'auth_required';

  return (
    <AuthLayout>
      <LoginForm initialNext={initialNext} authRequired={authRequired} />
    </AuthLayout>
  );
}
