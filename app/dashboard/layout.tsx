import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { SessionProvider } from '@/components/providers/session-provider';
import type { ProfileRole, SessionProfile } from '@/types/database';

/**
 * Authentication boundary for the whole workspace.
 *
 * The old layout was a client component that called `router.push()` during
 * render whenever the profile was missing, which React rejects ("cannot
 * update a component while rendering a different component") and which
 * briefly rendered the dashboard to signed-out visitors. Resolving the user
 * on the server means unauthenticated requests never reach the client at all.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/dashboard');
  }

  const { data } = await supabase.rpc('my_profile');
  const profile = data?.[0];

  if (!profile) {
    // The signup trigger provisions this row; if it is missing the account is
    // unusable, so end the session rather than rendering a broken shell.
    await supabase.auth.signOut();
    redirect('/login?error=profile_missing');
  }

  return (
    <SessionProvider
      initialProfile={
        { ...profile, role: profile.role as ProfileRole } as SessionProfile
      }
    >
      {children}
    </SessionProvider>
  );
}
