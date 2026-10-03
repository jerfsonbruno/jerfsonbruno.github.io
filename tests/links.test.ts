import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
// @ts-expect-error plain .mjs module
import { findBrokenLinks } from '../scripts/check-links.mjs';

function fixture(): string {
  const dir = mkdtempSync(join(tmpdir(), 'links-'));
  mkdirSync(join(dir, 'a', 'b'), { recursive: true });
  writeFileSync(join(dir, 'a', 'b', 'index.html'), '<html></html>');
  writeFileSync(join(dir, 'file one.css'), 'x{}');
  writeFileSync(
    join(dir, 'index.html'),
    `<a href="/file%20one.css">ok</a>
     <a href="/a/b/">dir</a>
     <a href="/a/b/#frag">frag</a>
     <a href="#top">self</a>
     <a href="https://example.com/x">ext</a>
     <a href="//cdn.example.com/x">ext2</a>
     <a href="mailto:a@b.c">m</a>
     <a href="/missing/">broken</a>
     <img src="/nope.png" srcset="/file%20one.css 1x, /nope2.png 2x">`,
  );
  return dir;
}

describe('findBrokenLinks', () => {
  it('reports only the broken internal links in a fixture', () => {
    const broken = findBrokenLinks(fixture()) as string[];
    expect(broken.some((b) => b.includes('/missing/'))).toBe(true);
    expect(broken.some((b) => b.includes('/nope.png'))).toBe(true);
    expect(broken.some((b) => b.includes('/nope2.png'))).toBe(true);
    expect(broken).toHaveLength(3);
  });

  it('finds no broken links in the real dist/ (skipped when dist/ is absent)', (ctx) => {
    if (!existsSync('dist')) {
      console.warn('dist/ not found: run `npm run build` first; skipping real-dist link check');
      ctx.skip();
    }
    expect(findBrokenLinks('dist')).toEqual([]);
  });
});
