'use client';

import { createBrowserClient } from '@supabase/ssr';
import { env } from '@/lib/env';
import type { Database } from '@/types/supabase';

type Client = ReturnType<typeof createBrowserClient<Database>>;

let browserClient: Client | undefined;

/**
 * Browser Supabase client.
 *
 * Memoised on purpose: components used to call `createClient()` inside the
 * render body, which produced a brand new client (and a brand new realtime
 * connection) on every render and made it unusable as a `useEffect`
 * dependency. One client per tab keeps auth state and channels stable.
 */
export function createClient(): Client {
  if (!browserClient) {
    browserClient = createBrowserClient<Database>(
      env.supabaseUrl,
      env.supabaseAnonKey,
    );
  }
  return browserClient;
}
