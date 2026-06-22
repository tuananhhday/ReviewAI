import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { title } from '@/content/forgot-password';

export const metadata: Metadata = {
  title,
};

export default function Page() {
  return <ForgotPasswordForm />;
}
