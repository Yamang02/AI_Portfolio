module.exports = {
  // Stable cache path so CI can restore the ts-jest transform cache.
  cacheDirectory: '<rootDir>/.jest-cache',
  projects: [
    {
      displayName: 'unit',
      preset: 'ts-jest',
      testEnvironment: 'node',
      setupFiles: ['<rootDir>/test/setup-env.cjs'],
      testMatch: ['<rootDir>/test/**/*.spec.ts'],
      testPathIgnorePatterns: ['http', 'integration'],
    },
    {
      displayName: 'http',
      preset: 'ts-jest',
      testEnvironment: 'node',
      setupFiles: ['<rootDir>/test/setup-env.cjs'],
      testMatch: ['<rootDir>/test/http/**/*.spec.ts'],
    },
    {
      displayName: 'integration',
      preset: 'ts-jest',
      testEnvironment: 'node',
      setupFiles: ['<rootDir>/test/setup-env.cjs'],
      testMatch: ['<rootDir>/test/integration/**/*.spec.ts'],
    },
  ],
};
