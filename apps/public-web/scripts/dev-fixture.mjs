import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDirectory = fileURLToPath(new URL('../', import.meta.url));
const nextCli = resolve(appDirectory, 'node_modules/next/dist/bin/next');
const server = spawn(process.execPath, [
  nextCli, 'dev', '--hostname', '127.0.0.1', '--port', '43100', ...process.argv.slice(2),
], {
  cwd: appDirectory,
  env: { ...process.env, PUBLIC_WEB_DATA_ADAPTER: 'fixture' },
  stdio: 'inherit',
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.kill(signal));
}

server.once('error', (error) => {
  process.stderr.write(`Could not start the Public Web fixture server: ${error.message}\n`);
  process.exitCode = 1;
});

server.once('exit', (code, signal) => {
  process.exitCode = signal ? 1 : (code ?? 1);
});
