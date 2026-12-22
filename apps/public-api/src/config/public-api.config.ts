import { parseBoolean, parseInteger } from './public-api.config.parsers';

export interface PublicApiConfig {
  port: number;
  corsOrigins: string[];
  throttleTtlMs: number;
  throttleLimit: number;
  trustProxy: boolean;
  databaseUrl: string;
  databasePoolMax: number;
  databaseConnectionTimeoutMs: number;
  databaseIdleTimeoutMs: number;
  databaseStatementTimeoutMs: number;
  assetManagedCloudName: string | undefined;
}

export function validatePublicApiConfig(
  env: NodeJS.ProcessEnv,
): PublicApiConfig {
  const port = env.PORT !== undefined && env.PORT.trim() !== ''
    ? parseInteger(env.PORT, 43101, 'PORT', 1, 65535)
    : parseInteger(env.PUBLIC_API_PORT, 43101, 'PUBLIC_API_PORT', 1, 65535);
  const corsOrigins = (env.PUBLIC_API_CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const throttleTtlMs = parseInteger(
    env.PUBLIC_API_THROTTLE_TTL_MS,
    60_000,
    'PUBLIC_API_THROTTLE_TTL_MS',
    1,
    86_400_000,
  );
  const throttleLimit = parseInteger(
    env.PUBLIC_API_THROTTLE_LIMIT,
    100,
    'PUBLIC_API_THROTTLE_LIMIT',
    1,
    100_000,
  );
  const trustProxy = parseBoolean(
    env.PUBLIC_API_TRUST_PROXY,
    false,
    'PUBLIC_API_TRUST_PROXY',
  );
  const databaseUrl = parseDatabaseUrl(env.PUBLIC_API_DATABASE_URL);
  const databasePoolMax = parseInteger(
    env.PUBLIC_API_DB_POOL_MAX,
    5,
    'PUBLIC_API_DB_POOL_MAX',
    1,
    20,
  );
  const databaseConnectionTimeoutMs = parseInteger(
    env.PUBLIC_API_DB_CONNECTION_TIMEOUT_MS,
    2_000,
    'PUBLIC_API_DB_CONNECTION_TIMEOUT_MS',
    100,
    30_000,
  );
  const databaseIdleTimeoutMs = parseInteger(
    env.PUBLIC_API_DB_IDLE_TIMEOUT_MS,
    10_000,
    'PUBLIC_API_DB_IDLE_TIMEOUT_MS',
    1_000,
    60_000,
  );
  const databaseStatementTimeoutMs = parseInteger(
    env.PUBLIC_API_DB_STATEMENT_TIMEOUT_MS,
    5_000,
    'PUBLIC_API_DB_STATEMENT_TIMEOUT_MS',
    100,
    60_000,
  );
  const assetManagedCloudName = parseManagedCloudName(
    env.PUBLIC_API_ASSET_MANAGED_CLOUD_NAME,
    env.NODE_ENV === 'production',
  );

  if (env.NODE_ENV === 'production' && corsOrigins.length === 0) {
    throw new Error('PUBLIC_API_CORS_ORIGINS is required in production.');
  }

  for (const origin of corsOrigins) {
    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error('PUBLIC_API_CORS_ORIGINS must contain valid origins.');
    }
    if (parsed.origin !== origin || !['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('PUBLIC_API_CORS_ORIGINS must contain valid origins.');
    }
  }

  return {
    port,
    corsOrigins,
    throttleTtlMs,
    throttleLimit,
    trustProxy,
    databaseUrl,
    databasePoolMax,
    databaseConnectionTimeoutMs,
    databaseIdleTimeoutMs,
    databaseStatementTimeoutMs,
    assetManagedCloudName,
  };
}

function parseManagedCloudName(
  value: string | undefined,
  required: boolean,
): string | undefined {
  if (value === undefined || value.trim() === '') {
    if (required) {
      throw new Error('PUBLIC_API_ASSET_MANAGED_CLOUD_NAME is required in production.');
    }
    return undefined;
  }

  if (value.length > 30 || !/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(value)) {
    throw new Error('PUBLIC_API_ASSET_MANAGED_CLOUD_NAME must be a valid Cloudinary cloud name.');
  }

  return value;
}

function parseDatabaseUrl(value: string | undefined): string {
  if (!value || value.trim() === '') {
    throw new Error('PUBLIC_API_DATABASE_URL is required.');
  }

  try {
    const parsed = new URL(value);
    if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
      throw new Error();
    }
  } catch {
    throw new Error('PUBLIC_API_DATABASE_URL must be a valid PostgreSQL URL.');
  }

  return value;
}
