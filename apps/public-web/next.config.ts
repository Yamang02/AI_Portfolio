import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

// pnpm Workspace의 의존성이 저장소 루트 node_modules에 있으므로 루트를 추적 기준으로 삼는다.
const workspaceRoot = fileURLToPath(new URL('../..', import.meta.url));

// REATIC may not be redistributed, so it is not in the repository or the image. Production serves the
// original files from a storage origin (S3/CloudFront) through this same-origin path. Read at build time.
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
  // The deploy image runs the traced standalone server; local `next start` and the e2e suites keep the default output.
  ...(process.env.PUBLIC_WEB_STANDALONE === '1' ? { output: 'standalone' as const } : {}),
  // 2026-12-20: three old teaching records moved from edu- to tch- ids. Keep the old addresses working permanently.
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
    // Next has loaded app-local .env files. Keep these defaults server-only.
    process.env.PUBLIC_WEB_DATA_ADAPTER ??= 'api';
    process.env.PUBLIC_API_BASE_URL ??= 'http://127.0.0.1:43101';
  }
  return nextConfig;
}
