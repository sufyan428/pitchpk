import { Suspense } from 'react';
import type { Metadata } from 'next';
import AuthForm from '@/components/auth/AuthForm';
import { Skeleton } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'Create account',
  description:
    'Join PitchPK as a founder or investor using a simple username and password.',
};

export default function SignupPage() {
  return (
    <main
      id="main"
      className="flex min-h-dvh items-center justify-center bg-background p-4 py-10"
    >
      <Suspense fallback={<Skeleton className="h-[36rem] w-full max-w-md" />}>
        <AuthForm mode="signup" />
      </Suspense>
    </main>
  );
}
