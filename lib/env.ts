/**
 * Public Supabase client configuration.
 *
 * Reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the
 * environment (stripping accidental surrounding quotes) and falls back to the
 * public PitchPK Supabase project credentials so zero-config deployments and
 * preview builds work cleanly without throwing at build time.
 */

const DEFAULT_SUPABASE_URL = 'https://nejgdqdtvtlyjehmxsmv.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5lamdkcWR0dnRseWplaG14c212Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI1NTc1MzcsImV4cCI6MjA4ODEzMzUzN30.LsiFrKN8vRE6Ab0Fk1Q21uYmWKALesYyufg6prMB-G4';

function readPublicEnv(value: string | undefined, fallback: string): string {
  const cleaned = value?.trim().replace(/^["']|["']$/g, '').trim();
  return cleaned && cleaned.length > 0 ? cleaned : fallback;
}

export const env = {
  supabaseUrl: readPublicEnv(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    DEFAULT_SUPABASE_URL,
  ),
  supabaseAnonKey: readPublicEnv(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    DEFAULT_SUPABASE_ANON_KEY,
  ),
} as const;
