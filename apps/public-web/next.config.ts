import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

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

export default nextConfig;
