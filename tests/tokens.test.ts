import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8').toLowerCase();

describe('design tokens', () => {
  for (const c of ['#0e0f11', '#17191c', '#2a2d32', '#f2f0eb', '#9a9ea6', '#f4f3f0', '#16171a', '#6ea8fe']) {
    it(`contains ${c}`, () => expect(css).toContain(c));
  }
  it('does not contain prototype navy', () => expect(css).not.toContain('#0b1020'));
});
