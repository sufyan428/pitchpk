import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import DashboardShell from '@/components/dashboard/DashboardShell';

/**
 * The signed-in workspace.
 *
 * Investors are held at onboarding until they have a verified profile — that
 * flag is what unlocks investor-only pitches and deal rooms in RLS, so the UI
 * gate here mirrors the database rule instead of contradicting it. The
 * onboarding route lives in a sibling route group so it is not gated by
 * itself, which is what used to cause a redirect loop.
 */
export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data } = await supabase.rpc('my_profile');
  const profile = data?.[0];

  if (profile?.role === 'investor' && !profile.is_profile_completed) {
    redirect('/dashboard/complete-profile');
  }

  return <DashboardShell>{children}</DashboardShell>;
}
