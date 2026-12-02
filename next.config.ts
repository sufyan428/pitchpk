import type { NextConfig } from 'next';

function getSupabaseHost(): string {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/^["']|["']$/g, '');
  if (raw) {
    try {
      return new URL(raw).hostname;
    } catch {
      // Fall through to default host
    }
  }
  return 'nejgdqdtvtlyjehmxsmv.supabase.co';
}

const supabaseHost = getSupabaseHost();

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Type errors fail the build. (Next 16 removed the `eslint` build option;
  // linting runs as its own `npm run lint` step instead.)
  typescript: { ignoreBuildErrors: false },

  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/**' }]
      : [],
  },

  // Self-contained server bundle for container deployments only
  output: process.env.DOCKER_BUILD ? 'standalone' : undefined,

  // Trims the "X-Powered-By: Next.js" fingerprint from every response.
  poweredByHeader: false,
};

export default nextConfig;
