import fs from 'node:fs';
import path from 'node:path';

export function slugify(value) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) throw new Error('App name must contain at least one letter or number.');
  return slug;
}

export function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (
      entry.name === '.git' ||
      entry.name === 'node_modules' ||
      entry.name === '.wrangler' ||
      entry.name === 'dist' ||
      entry.name === 'build'
    )
      return [];
    return entry.isDirectory() ? walk(full) : [full];
  });
}

export function replaceInFiles(root, replacements) {
  for (const file of walk(root)) {
    if (/\.(png|jpg|jpeg|gif|ico|zip|woff2?)$/i.test(file)) continue;
    const before = fs.readFileSync(file, 'utf8');
    let after = before;
    for (const [from, to] of replacements) after = after.split(from).join(to);
    if (after !== before) fs.writeFileSync(file, after);
  }
}

export function updateJson(file, mutate) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  mutate(data);
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}
