import type { NextConfig } from 'next';

const r2_public_url = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

function build_remote_patterns(): NonNullable<
  NextConfig['images']
>['remotePatterns'] {
  if (!r2_public_url) return [];
  const { protocol, hostname, port } = new URL(r2_public_url);
  return [
    {
      protocol: protocol.replace(':', '') as 'http' | 'https',
      hostname,
      port,
      pathname: '/**',
      search: '',
    },
  ];
}

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: build_remote_patterns(),
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
