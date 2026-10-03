// Finds broken internal links (href/src/srcset starting with "/") in a built site.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

function targets(html) {
  const found = [];
  for (const m of html.matchAll(/\s(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) found.push(m[1] ?? m[2]);
  for (const m of html.matchAll(/\ssrcset\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    for (const part of (m[1] ?? m[2]).split(',')) {
      const url = part.trim().split(/\s+/)[0];
      if (url) found.push(url);
    }
  }
  return found;
}

function exists(dist, url) {
  if (!url.startsWith('/') || url.startsWith('//')) return true; // external, relative or fragment-only
  let path = url.split('#')[0].split('?')[0];
  try { path = decodeURIComponent(path); } catch { /* keep raw */ }
  const full = resolve(dist, '.' + path);
  if (!full.startsWith(resolve(dist))) return false;
  if (existsSync(full) && statSync(full).isFile()) return true;
  return existsSync(join(full, 'index.html'));
}

export function findBrokenLinks(distDir) {
  const broken = [];
  for (const file of walk(distDir)) {
    for (const url of targets(readFileSync(file, 'utf8'))) {
      if (!exists(distDir, url)) broken.push(`${relative(distDir, file)}: ${url}`);
    }
  }
  return broken;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const dist = process.argv[2] ?? 'dist';
  if (!existsSync(dist)) { console.error(`${dist}/ not found`); process.exit(1); }
  const broken = findBrokenLinks(dist);
  if (broken.length) { console.error(`${broken.length} broken link(s):\n` + broken.join('\n')); process.exit(1); }
  console.log('No broken internal links.');
}
