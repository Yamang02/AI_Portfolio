import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const workspaceRoot = fileURLToPath(new URL('../..', import.meta.url));

function resolveReaticFontOrigin(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const url = new URL(trimmed);
  if (url.protocol !== 'https:' || url.search !== '' || url.hash !== '' || url.username !== '' || url.password !== '') {
    throw new Error('PUBLIC_WEB_REATIC_FONT_ORIGIN must be a plain https origin or path prefix.');
  }
  return url.href.replace(/\/+$/, '');
}

const reaticFontOrigin = resolveReaticFontOrigin(process.env.PUBLIC_WEB_REATIC_FONT_ORIGIN);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  pageExtensions: [
    ...(process.env.NODE_ENV !== 'production' || process.env.PUBLIC_WEB_DEV_ROUTES === '1' ? ['dev.tsx'] : []),
    'tsx', 'ts', 'jsx', 'js',
  ],
  outputFileTracingRoot: workspaceRoot,
  ...(process.env.PUBLIC_WEB_STANDALONE === '1' ? { output: 'standalone' as const } : {}),
  async redirects() {
    return [
      { source: '/teaching/edu-003', destination: '/teaching/tch-015', permanent: true },
      { source: '/teaching/edu-004', destination: '/teaching/tch-016', permanent: true },
      { source: '/teaching/edu-005', destination: '/teaching/tch-017', permanent: true },
    ];
  },
  ...(reaticFontOrigin === undefined
    ? {}
    : {
        async rewrites() {
          return [{ source: '/fonts/reatic/:file', destination: `${reaticFontOrigin}/:file` }];
        },
      }),
  turbopack: {
    root: workspaceRoot,
  },
};

export default function configureNext(phase: string): NextConfig {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    process.env.PUBLIC_WEB_DATA_ADAPTER ??= 'api';
    process.env.PUBLIC_API_BASE_URL ??= 'http://127.0.0.1:43101';
  }
  return nextConfig;
}
