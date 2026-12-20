process.env.NODE_ENV = 'test';
process.env.PUBLIC_API_PORT = '3200';
process.env.PUBLIC_API_CORS_ORIGINS = 'http://localhost:3100';
process.env.PUBLIC_API_THROTTLE_TTL_MS = '60000';
process.env.PUBLIC_API_THROTTLE_LIMIT = '3';
process.env.PUBLIC_API_TRUST_PROXY = 'false';
process.env.PUBLIC_API_DATABASE_URL = 'postgresql://127.0.0.1/public_api_test';
process.env.PUBLIC_API_ASSET_MANAGED_CLOUD_NAME = 'public-api-test';
