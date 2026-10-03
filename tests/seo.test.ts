import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const hasDist = existsSync('dist/sitemap-0.xml');
const dist = describe.skipIf(!hasDist);

describe('static SEO assets', () => {
  it('robots.txt allows all and points to the sitemap index', () => {
    const r = readFileSync('public/robots.txt', 'utf8');
    expect(r).toMatch(/Allow: \//);
    expect(r).toContain('https://jerfsonbruno.github.io/sitemap-index.xml');
  });
  it('has the SVG favicon', () => {
    expect(readFileSync('public/favicon.svg', 'utf8')).toContain('#ffb547');
  });
});

dist('built output (requires a prior npm run build)', () => {
  const sitemap = hasDist ? readFileSync('dist/sitemap-0.xml', 'utf8') : '';
  it('sitemap excludes 404, the root redirect and legacy Hugo URLs', () => {
    const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(20);
    expect(locs.some((l) => l.includes('404'))).toBe(false);
    expect(locs).not.toContain('https://jerfsonbruno.github.io/');
    expect(locs.every((l) => /\/(pt|en|es)\//.test(l))).toBe(true);
  });
  it('404.html is noindex', () => {
    expect(readFileSync('dist/404.html', 'utf8')).toContain('name="robots" content="noindex"');
  });
  it('contains no private data', () => {
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(html|xml|txt|css|js|json|svg)$/.test(n)) files.push(p);
      }
    };
    walk('dist');
    const bad = /98546801|@ufpe\.br|@uc\.cl|@uol\.com\.br/;
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      expect(bad.test(text), f).toBe(false);
      const emails = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? [];
      for (const e of emails) {
        if (/\.(png|jpe?g|svg|webp|woff2?)$/i.test(e)) continue; // e.g. image@2x.png
        expect(e, f).toBe('jerfson35@gmail.com');
      }
    }
  });
});
