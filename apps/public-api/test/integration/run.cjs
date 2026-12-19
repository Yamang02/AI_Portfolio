/* eslint-disable @typescript-eslint/no-require-imports */
const { spawnSync } = require('node:child_process');

const integrationDatabaseUrl = process.env.PUBLIC_API_TEST_DATABASE_URL;
if (!integrationDatabaseUrl) {
  process.stderr.write('BLOCKED: PUBLIC_API_TEST_DATABASE_URL is required for DB integration tests.\n');
  process.exit(2);
}

const list = spawnSync(
  'pnpm',
  ['exec', 'jest', '--selectProjects', 'integration', '--listTests', '--json'],
  {
    cwd: process.cwd(),
    encoding: 'utf8',
    shell: true,
  },
);

if (list.status !== 0) {
  process.stderr.write(list.stderr || list.stdout);
  process.exit(list.status || 1);
}

let tests;
try {
  tests = JSON.parse(list.stdout);
} catch {
  process.stderr.write('Could not read the integration test list.\n');
  process.exit(1);
}

if (tests.length === 0) {
  process.stderr.write('BLOCKED: no DB integration tests are present.\n');
  process.exit(2);
}

const run = spawnSync(
  'pnpm',
  ['exec', 'jest', '--runInBand', '--selectProjects', 'integration'],
  {
    cwd: process.cwd(),
    stdio: 'inherit',
    shell: true,
  },
);
process.exit(run.status ?? 1);
