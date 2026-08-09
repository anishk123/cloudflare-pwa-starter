#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { slugify, walk } from './lib/project.mjs';

const args = process.argv.slice(2);
const readArg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
if (args.includes('--help') || !readArg('--name')) {
  console.log(
    `Usage: pnpm create:app -- --name <app-name> [--directory <path>] [--title "App Title"] [--github-repo owner/repo]\n\nCopies this starter into a new directory, removes generated state, and configures names.\nExample: pnpm create:app -- --name my-product --directory ../my-product`
  );
  process.exit(args.includes('--help') ? 0 : 1);
}
const source = process.cwd();
const name = slugify(readArg('--name'));
const target = path.resolve(readArg('--directory') ?? path.join('..', name));
if (fs.existsSync(target) && fs.readdirSync(target).length) throw new Error(`Target directory is not empty: ${target}`);
fs.mkdirSync(target, { recursive: true });
for (const file of walk(source)) {
  const rel = path.relative(source, file);
  if (rel === '.starter-config.json') continue;
  const out = path.join(target, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.copyFileSync(file, out);
}
const configureArgs = ['scripts/configure-app.mjs', '--name', name];
if (readArg('--title')) configureArgs.push('--title', readArg('--title'));
if (readArg('--github-repo')) configureArgs.push('--github-repo', readArg('--github-repo'));
const result = spawnSync(process.execPath, configureArgs, { cwd: target, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);
console.log(`\nCreated ${target}`);
console.log(`cd ${target}`);
console.log('corepack enable && pnpm install');
console.log('pnpm dev');
