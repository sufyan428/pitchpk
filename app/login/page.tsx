import { Suspense } from 'react';
import type { Metadata } from 'next';
import AuthForm from '@/components/auth/AuthForm';
import { Skeleton } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to PitchPK with your username and password.',
};

export default function LoginPage() {
  return (
    <main
      id="main"
      className="flex min-h-dvh items-center justify-center bg-background p-4"
    >
      <Suspense fallback={<Skeleton className="h-[28rem] w-full max-w-md" />}>
        <AuthForm mode="login" />
      </Suspense>
    </main>
  );
}
