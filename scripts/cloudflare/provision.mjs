#!/usr/bin/env node
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

if (process.argv.includes('--help')) {
  console.log(
    `Usage: pnpm cf:provision\n\nCreates D1, R2, main Queue, and dead-letter Queue using Wrangler, then writes the D1 ID into both Worker configs.\nRequires CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID (or an interactive wrangler login).`
  );
  process.exit(0);
}
const config = fs.existsSync('.starter-config.json')
  ? JSON.parse(fs.readFileSync('.starter-config.json', 'utf8'))
  : { name: 'cloudflare-pwa-starter' };
const name = config.name;
const run = (args, capture = false) => {
  const result = spawnSync('pnpm', ['exec', 'wrangler', ...args], {
    encoding: 'utf8',
    stdio: capture ? ['inherit', 'pipe', 'inherit'] : 'inherit',
    shell: process.platform === 'win32'
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
  return result.stdout ?? '';
};
run(['whoami']);
const output = run(['d1', 'create', `${name}-db`], true);
const id = output.match(/database_id\s*=\s*"([a-f0-9-]+)"/i)?.[1] ?? output.match(/([a-f0-9]{8}-[a-f0-9-]{27,})/i)?.[1];
if (!id)
  throw new Error(
    `D1 was created but its ID could not be parsed. Run "pnpm exec wrangler d1 list" and replace REPLACE_WITH_D1_DATABASE_ID manually.`
  );
for (const file of ['apps/api/wrangler.jsonc', 'apps/jobs/wrangler.jsonc']) {
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replaceAll('REPLACE_WITH_D1_DATABASE_ID', id));
}
run(['r2', 'bucket', 'create', `${name}-attachments`]);
run(['queues', 'create', `${name}-jobs`]);
run(['queues', 'create', `${name}-jobs-dlq`]);
console.log(`Provisioned Cloudflare resources for ${name} and configured D1 ID ${id}.`);
console.log('Next: pnpm cf:migrate && pnpm cf:deploy');
