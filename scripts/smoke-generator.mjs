#!/usr/bin/env node
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const tempRoot = await mkdtemp(join(tmpdir(), 'cf-pwa-starter-'));
const target = join(tempRoot, 'sample-product');
try {
  const result = spawnSync(
    process.execPath,
    [resolve('scripts/create-app.mjs'), '--name', 'sample-product', '--title', 'Sample Product', '--directory', target],
    { stdio: 'inherit' }
  );
  if (result.status !== 0) process.exit(result.status ?? 1);

  const apiConfig = await readFile(join(target, 'apps/api/wrangler.jsonc'), 'utf8');
  const jobsConfig = await readFile(join(target, 'apps/jobs/wrangler.jsonc'), 'utf8');
  const webConfig = await readFile(join(target, 'apps/web/wrangler.jsonc'), 'utf8');
  const packageJson = await readFile(join(target, 'package.json'), 'utf8');

  const expected = [
    'sample-product-api',
    'sample-product-jobs',
    'sample-product-web',
    'sample-product-db',
    'sample-product-jobs-dlq'
  ];
  const combined = [apiConfig, jobsConfig, webConfig, packageJson].join('\n');
  for (const value of expected) {
    if (!combined.includes(value)) throw new Error(`Generated project is missing ${value}`);
  }
  if (combined.includes('cloudflare-pwa-starter-api'))
    throw new Error('Generated project retained starter Worker names');

  console.log('Generator smoke test passed.');
} finally {
  await rm(tempRoot, { recursive: true, force: true });
}
