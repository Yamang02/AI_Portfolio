import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

// pnpm Workspace의 의존성이 저장소 루트 node_modules에 있으므로 루트를 추적 기준으로 삼는다.
const workspaceRoot = fileURLToPath(new URL('../..', import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  pageExtensions: [
    ...(process.env.NODE_ENV !== 'production' || process.env.PUBLIC_WEB_DEV_ROUTES === '1' ? ['dev.tsx'] : []),
    'tsx', 'ts', 'jsx', 'js',
  ],
  outputFileTracingRoot: workspaceRoot,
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
