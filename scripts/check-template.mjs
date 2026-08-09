#!/usr/bin/env node
import { access, readFile, readdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';

const root = process.cwd();
const requiredFiles = [
  'README.md',
  'AGENTS.md',
  'CLAUDE.md',
  'CODEX.md',
  'OMNIAGENT.md',
  'package.json',
  'pnpm-workspace.yaml',
  'turbo.json',
  '.github/workflows/ci.yml',
  '.github/workflows/codeql.yml',
  '.github/workflows/dependency-review.yml',
  '.github/dependabot.yml',
  'apps/web/wrangler.jsonc',
  'apps/api/wrangler.jsonc',
  'apps/jobs/wrangler.jsonc',
  'scripts/create-app.mjs',
  'scripts/configure-app.mjs',
  'scripts/dev.mjs',
  'scripts/cloudflare/provision.mjs',
  'scripts/cloudflare/deploy.mjs',
  'docs/CONTRACTS.md',
  'docs/EXTENDING_THE_STARTER.md'
];

const failures = [];
for (const file of requiredFiles) {
  try {
    await access(resolve(root, file));
  } catch {
    failures.push(`Missing required file: ${file}`);
  }
}

const packageJson = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
for (const script of [
  'dev',
  'verify',
  'contracts:check',
  'template:check',
  'template:smoke',
  'cf:provision',
  'cf:deploy'
]) {
  if (!packageJson.scripts?.[script]) failures.push(`Missing root package script: ${script}`);
}

async function packageManifests(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await packageManifests(path)));
    else if (entry.name === 'package.json') files.push(path);
  }
  return files;
}

const packageFiles = await packageManifests(root);
for (const absoluteFile of packageFiles) {
  const file = relative(root, absoluteFile);
  const parsed = JSON.parse(await readFile(absoluteFile, 'utf8'));
  for (const section of ['dependencies', 'devDependencies', 'peerDependencies']) {
    for (const [name, version] of Object.entries(parsed[section] ?? {})) {
      if (version === 'latest' || version === '*') failures.push(`${file}: ${name} must not use ${version}`);
    }
  }
}

const readme = await readFile(resolve(root, 'README.md'), 'utf8');
for (const phrase of [
  'Cloudflare API token permissions',
  'pnpm dev',
  'pnpm cf:provision',
  'pnpm cf:deploy',
  'AGENTS.md',
  'Contract-first development'
]) {
  if (!readme.includes(phrase)) failures.push(`README is missing required guidance: ${phrase}`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(
  `Template checks passed (${requiredFiles.length} required files, ${packageFiles.length} package manifests).`
);
