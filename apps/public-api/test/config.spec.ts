import { validatePublicApiConfig } from '../src/config/public-api.config';

const TEST_DATABASE_URL = 'postgresql://127.0.0.1/public_api_test';

function validateConfig(env: NodeJS.ProcessEnv) {
  return validatePublicApiConfig({
    PUBLIC_API_DATABASE_URL: TEST_DATABASE_URL,
    PUBLIC_API_ASSET_MANAGED_CLOUD_NAME: 'public-api-test',
    ...env,
  });
}

describe('Public API startup configuration', () => {
  it('applies safe local defaults', () => {
    expect(validatePublicApiConfig({
      NODE_ENV: 'test',
      PUBLIC_API_DATABASE_URL: 'postgresql://127.0.0.1/public_api_test',
    })).toEqual({
      port: 43101,
      corsOrigins: [],
      throttleTtlMs: 60_000,
      throttleLimit: 100,
      trustProxy: false,
      databaseUrl: 'postgresql://127.0.0.1/public_api_test',
      databasePoolMax: 5,
      databaseConnectionTimeoutMs: 2_000,
      databaseIdleTimeoutMs: 10_000,
      databaseStatementTimeoutMs: 5_000,
      assetManagedCloudName: undefined,
    });
  });

  it('requires a valid runtime PostgreSQL URL and ignores the integration-only key', () => {
    expect(() => validatePublicApiConfig({
      PUBLIC_API_TEST_DATABASE_URL: 'postgresql://127.0.0.1/integration',
    })).toThrow('PUBLIC_API_DATABASE_URL is required.');
    expect(() => validatePublicApiConfig({ PUBLIC_API_DATABASE_URL: 'https://example.test' }))
      .toThrow('PUBLIC_API_DATABASE_URL must be a valid PostgreSQL URL.');
  });

  it('validates database pool and timeout overrides', () => {
    expect(validatePublicApiConfig({
      PUBLIC_API_DATABASE_URL: 'postgresql://127.0.0.1/public_api_test',
      PUBLIC_API_DB_POOL_MAX: '8',
      PUBLIC_API_DB_CONNECTION_TIMEOUT_MS: '1500',
      PUBLIC_API_DB_IDLE_TIMEOUT_MS: '12000',
      PUBLIC_API_DB_STATEMENT_TIMEOUT_MS: '4000',
    })).toMatchObject({
      databasePoolMax: 8,
      databaseConnectionTimeoutMs: 1_500,
      databaseIdleTimeoutMs: 12_000,
      databaseStatementTimeoutMs: 4_000,
    });
    expect(() => validatePublicApiConfig({
      PUBLIC_API_DATABASE_URL: 'postgresql://127.0.0.1/public_api_test',
      PUBLIC_API_DB_POOL_MAX: '21',
    })).toThrow('PUBLIC_API_DB_POOL_MAX is out of range.');
  });

  it('prefers the platform PORT over PUBLIC_API_PORT', () => {
    expect(validateConfig({ PORT: '3201', PUBLIC_API_PORT: '3202' }).port)
      .toBe(3201);
  });

  it('uses PUBLIC_API_PORT when PORT is absent', () => {
    expect(validateConfig({ PUBLIC_API_PORT: '3202' }).port).toBe(3202);
  });

  it('rejects an invalid platform PORT and names the variable', () => {
    expect(() => validateConfig({ PORT: 'invalid', PUBLIC_API_PORT: '3202' }))
      .toThrow('PORT must be an integer.');
  });

  it('rejects invalid numeric, boolean, and origin values', () => {
    expect(() => validateConfig({ PUBLIC_API_PORT: '0' })).toThrow();
    expect(() => validateConfig({ PUBLIC_API_TRUST_PROXY: 'yes' })).toThrow();
    expect(() => validateConfig({ PUBLIC_API_CORS_ORIGINS: 'not an origin' }))
      .toThrow();
  });

  it('requires an origin allowlist in production', () => {
    expect(() => validateConfig({ NODE_ENV: 'production' })).toThrow(
      'PUBLIC_API_CORS_ORIGINS is required in production.',
    );
  });

  it('requires and validates the managed Cloudinary tenant in production', () => {
    expect(() => validateConfig({
      NODE_ENV: 'production',
      PUBLIC_API_CORS_ORIGINS: 'https://public.example.test',
      PUBLIC_API_ASSET_MANAGED_CLOUD_NAME: undefined,
    })).toThrow(
      'PUBLIC_API_ASSET_MANAGED_CLOUD_NAME is required in production.',
    );
    expect(validateConfig({
      NODE_ENV: 'development',
      PUBLIC_API_ASSET_MANAGED_CLOUD_NAME: 'portfolio-cloud',
    }).assetManagedCloudName).toBe('portfolio-cloud');
    expect(() => validateConfig({
      PUBLIC_API_ASSET_MANAGED_CLOUD_NAME: 'invalid_cloud_name',
    })).toThrow('PUBLIC_API_ASSET_MANAGED_CLOUD_NAME must be a valid Cloudinary cloud name.');
    expect(() => validateConfig({
      PUBLIC_API_ASSET_MANAGED_CLOUD_NAME: 'a'.repeat(31),
    })).toThrow('PUBLIC_API_ASSET_MANAGED_CLOUD_NAME must be a valid Cloudinary cloud name.');
  });
});
