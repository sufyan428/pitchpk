import Link from 'next/link';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { ThemeToggle } from '@/components/providers/theme-provider';
import SignOutButton from '@/components/dashboard/SignOutButton';

/**
 * Minimal chrome for onboarding.
 *
 * This route group deliberately sits outside the workspace layout: gating the
 * "complete your profile" page on having a complete profile is what produced
 * the original redirect loop.
 */
export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data } = await supabase.rpc('my_profile');
  const profile = data?.[0];

  // Founders have nothing to verify, and a verified investor is already done.
  if (profile && (profile.role !== 'investor' || profile.is_profile_completed)) {
    redirect('/dashboard');
  }

  return (
    <div className="brand-glow flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-display text-lg font-extrabold text-primary-foreground">
            P
          </span>
          <span className="font-display text-xl font-bold text-primary">
            Pitch<span className="text-accent">PK</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>

      <main id="main" className="flex-1 px-4 pb-16 pt-4 sm:px-8">
        {children}
      </main>
    </div>
  );
}
