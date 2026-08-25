'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { ProfileRole, SessionProfile } from '@/types/database';

type SessionContextValue = {
  profile: SessionProfile;
  isPitcher: boolean;
  isInvestor: boolean;
  /** Re-reads the profile after the user edits it. */
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = React.createContext<SessionContextValue | null>(null);

/**
 * Holds the signed-in user's profile for the whole dashboard.
 *
 * The initial value is fetched on the server, so the shell renders with the
 * user's name already in place instead of flashing a spinner. Previously every
 * page mounted its own `useProfile()` hook, which meant one `getUser()` round
 * trip plus one profile query per page, all of them re-running on navigation.
 */
export function SessionProvider({
  initialProfile,
  children,
}: {
  initialProfile: SessionProfile;
  children: React.ReactNode;
}) {
  const [profile, setProfile] = React.useState(initialProfile);
  const [lastServerProfile, setLastServerProfile] = React.useState(initialProfile);
  const router = useRouter();
  const supabase = createClient();

  // A server-rendered navigation brings a fresh profile with it. Adjusting
  // state during render is React's documented way to react to a changed prop
  // without the extra commit an effect would cost.
  if (lastServerProfile !== initialProfile) {
    setLastServerProfile(initialProfile);
    setProfile(initialProfile);
  }

  const refresh = React.useCallback(async () => {
    const { data } = await supabase.rpc('my_profile');
    const next = data?.[0];
    if (next) {
      setProfile({ ...next, role: next.role as ProfileRole } as SessionProfile);
    }
    router.refresh();
  }, [supabase, router]);

  const signOut = React.useCallback(async () => {
    await supabase.auth.signOut();
    // Full navigation so the proxy re-runs and the router cache is discarded.
    window.location.assign(new URL('/', window.location.origin));
  }, [supabase]);

  // If the session ends in another tab, drop this one out of the dashboard too.
  React.useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        router.replace('/login');
      }
    });
    return () => subscription.unsubscribe();
  }, [supabase, router]);

  const value = React.useMemo<SessionContextValue>(
    () => ({
      profile,
      isPitcher: profile.role === 'pitcher',
      isInvestor: profile.role === 'investor',
      refresh,
      signOut,
    }),
    [profile, refresh, signOut],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = React.useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used inside <SessionProvider>.');
  }
  return ctx;
}
