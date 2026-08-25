import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { env } from '@/lib/env';
import type { Database } from '@/types/supabase';

/**
 * Session-less client for genuinely public data.
 *
 * The cookie-bound server client forces every page that touches it into
 * dynamic rendering. The marketing pages only need aggregate counts, so they
 * use this instead and stay statically cacheable.
 */
export function createPublicClient() {
  return createSupabaseClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
