import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { LEGACY_MAP, NON_POST_URLS } from '../scripts/legacy-map.mjs';

const ROOT = path.resolve(__dirname, '..');
const blogDir = path.join(ROOT, 'src/content/blog');
const migrated = Object.values(LEGACY_MAP)
  .filter((v) => v.startsWith('/pt/blog/') && v !== '/pt/blog/')
  .map((v) => v.split('/')[3]);

describe('LEGACY_MAP', () => {
  it('maps to /pt/ targets and existing blog posts', () => {
    for (const [, v] of Object.entries(LEGACY_MAP)) {
      expect(v.startsWith('/pt/')).toBe(true);
      if (v.startsWith('/pt/blog/') && v !== '/pt/blog/') {
        expect(fs.existsSync(path.join(blogDir, `${v.split('/')[3]}.md`)), v).toBe(true);
      }
    }
  });
  it('keys are existing legacy folders or listed non-post URLs', () => {
    for (const k of Object.keys(LEGACY_MAP)) {
      if (NON_POST_URLS.includes(k)) continue;
      expect(fs.existsSync(path.join(ROOT, '_legacy', k.replaceAll('/', ''), 'index.md')), k).toBe(true);
    }
  });
});

describe('migrated posts', () => {
  const files = migrated.map((s) => path.join(blogDir, `${s}.md`));
  it('has 12 posts', () => expect(files.length).toBe(12));
  it('has valid frontmatter', () => {
    for (const f of files) {
      const fm = fs.readFileSync(f, 'utf8').split('---')[1];
      expect(fm, f).toMatch(/^title: ".+"$/m);
      expect(fm, f).toMatch(/^date: \d{4}-\d{2}-\d{2}$/m);
      expect(fm, f).toMatch(/^lang: pt$/m);
      expect(fm, f).toMatch(/^tags: \[.+\]$/m);
      expect(fm, f).toMatch(/^summary: ".+"$/m);
    }
  });
  it('has every referenced image under public/', () => {
    for (const f of files) {
      const t = fs.readFileSync(f, 'utf8');
      const refs = [...t.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g), ...t.matchAll(/<img[^>]*\bsrc=["']([^"']+)/g)].map((m) => m[1]);
      for (const r of refs) {
        if (/^https?:/.test(r)) continue;
        expect(fs.existsSync(path.join(ROOT, 'public', decodeURIComponent(r))), `${f}: ${r}`).toBe(true);
      }
    }
  });
});
