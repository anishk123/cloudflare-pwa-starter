#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
if (process.argv.includes('--help')) {
  console.log(
    `Usage: pnpm cf:deploy\n\nRuns verification, then deploys API, jobs, and web Workers in dependency order.\nRequires provisioned resources and Cloudflare authentication.`
  );
  process.exit(0);
}
const run = (args) => {
  const r = spawnSync('pnpm', args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run(['verify']);
run(['--filter', '@starter/api', 'deploy']);
run(['--filter', '@starter/jobs', 'deploy']);
run(['--filter', '@starter/web', 'deploy']);
