import { AuthLayout, LoginForm } from '@/components/auth';

export const metadata = {
  title: 'Log In – HireVision AI',
  description: 'Log in to your HireVision AI account to manage automated interviews, screen candidates, and view assessment scorecards.',
};

export default function LoginPage() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}
