import { Suspense } from 'react';
import type { Metadata } from 'next';
import AuthForm from '@/components/auth/AuthForm';
import { Skeleton } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'Create an account',
  description:
    'Join PitchPK as a founder or an investor. All you need is your name, mobile number and a password.',
};

export default function SignupPage() {
  return (
    <main
      id="main"
      className="brand-glow flex min-h-dvh items-center justify-center p-4 py-10"
    >
      <Suspense fallback={<Skeleton className="h-[38rem] w-full max-w-md" />}>
        <AuthForm mode="signup" />
      </Suspense>
    </main>
  );
}
