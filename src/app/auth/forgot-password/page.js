import { AuthLayout, ForgotPasswordForm } from '@/components/auth';

export const metadata = {
  title: 'Reset Password – HireVision AI',
  description: 'Reset your password to regain access to your HireVision AI enterprise workspace.',
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
