/**
 * Fail fast on misconfiguration.
 *
 * The previous implementation returned `{} as any` when the Supabase
 * environment variables were missing, which turned a configuration error
 * into a pile of confusing `undefined is not a function` crashes deep
 * inside feature code. Surfacing it here means the app refuses to start
 * with a message that says exactly what to fix.
 */

function required(name: string, value: string | undefined): string {
  if (!value || value.trim().length === 0) {
    throw new Error(
      `Missing required environment variable "${name}". ` +
        `Copy .env.example to .env.local and fill in your Supabase project credentials.`,
    );
  }
  return value.trim();
}

export const env = {
  supabaseUrl: required(
    'NEXT_PUBLIC_SUPABASE_URL',
    process.env.NEXT_PUBLIC_SUPABASE_URL,
  ),
  supabaseAnonKey: required(
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  ),
} as const;
