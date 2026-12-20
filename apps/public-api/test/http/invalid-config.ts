import { createApp } from '../../src/main';

void createApp()
  .then(() => { process.exitCode = 2; })
  .catch(() => { process.exitCode = 1; });
