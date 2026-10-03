import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// Elements that also carry `.wrap` must not zero horizontal padding via shorthand.
const bad = /padding:\s*\S+\s+\S+/;
describe('wrap gutter', () => {
  it('page.css .page rule keeps .wrap inline padding', () => {
    const rule = readFileSync('src/styles/page.css', 'utf8').match(/^\.page\s*\{([^}]*)\}/m)![1];
    expect(rule).not.toMatch(bad);
  });
  it('Post.astro .post rule keeps .wrap inline padding', () => {
    const rule = readFileSync('src/layouts/Post.astro', 'utf8').match(/^\s*\.post\s*\{([^}]*)\}/m)![1];
    expect(rule).not.toMatch(bad);
  });
});
