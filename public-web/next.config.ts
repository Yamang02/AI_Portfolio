import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

// 저장소 루트에도 잠금 파일이 있으므로 앱 루트를 명시한다.
const appRoot = fileURLToPath(new URL('.', import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  pageExtensions: [
    ...(process.env.NODE_ENV !== 'production' || process.env.PUBLIC_WEB_DEV_ROUTES === '1' ? ['dev.tsx'] : []),
    'tsx', 'ts', 'jsx', 'js',
  ],
  outputFileTracingRoot: appRoot,
  turbopack: {
    root: appRoot,
  },
};

export default nextConfig;
