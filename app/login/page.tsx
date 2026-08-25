import { Suspense } from 'react';
import type { Metadata } from 'next';
import AuthForm from '@/components/auth/AuthForm';
import { Skeleton } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your PitchPK account with your mobile number.',
};

export default function LoginPage() {
  return (
    <main
      id="main"
      className="brand-glow flex min-h-dvh items-center justify-center p-4"
    >
      <Suspense fallback={<Skeleton className="h-[30rem] w-full max-w-md" />}>
        <AuthForm mode="login" />
      </Suspense>
    </main>
  );
}
