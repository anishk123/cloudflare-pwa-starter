#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { replaceInFiles, slugify, updateJson } from './lib/project.mjs';

const args = process.argv.slice(2);
const readArg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
if (args.includes('--help') || !readArg('--name')) {
  console.log(
    `Usage: pnpm configure -- --name <app-name> [--title "App Title"] [--github-repo owner/repo]\n\nRenames Worker/resource identifiers in the current repository.\nRun once on a fresh clone before provisioning Cloudflare resources.`
  );
  process.exit(args.includes('--help') ? 0 : 1);
}
const name = slugify(readArg('--name'));
const title =
  readArg('--title') ??
  name
    .split('-')
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(' ');
const githubRepo = readArg('--github-repo');
if (githubRepo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(githubRepo)) {
  throw new Error('--github-repo must use owner/repository format.');
}
const root = process.cwd();
replaceInFiles(root, [
  ['cloudflare-pwa-starter', name],
  ['starter-db', `${name}-db`],
  ['starter-attachments', `${name}-attachments`],
  ['starter-jobs-dlq', `${name}-jobs-dlq`],
  ['starter-jobs', `${name}-jobs`],
  ['Cloudflare PWA Starter', title],
  ...(githubRepo
    ? [
        ['OWNER/REPOSITORY', githubRepo],
        ['anishk123/cloudflare-pwa-starter', githubRepo]
      ]
    : [])
]);
updateJson(path.join(root, 'package.json'), (pkg) => {
  pkg.name = name;
});
fs.writeFileSync(
  path.join(root, '.starter-config.json'),
  `${JSON.stringify({ name, title, githubRepo: githubRepo ?? null, configuredAt: new Date().toISOString() }, null, 2)}\n`
);
console.log(`Configured starter as ${title} (${name}).`);
console.log('Next: pnpm install && pnpm dev');
