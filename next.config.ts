import type { NextConfig } from 'next';

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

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
