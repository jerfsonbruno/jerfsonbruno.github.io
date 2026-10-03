import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8').toLowerCase();

describe('design tokens', () => {
  for (const c of ['#0e0f11', '#17191c', '#2a2d32', '#f2f0eb', '#9a9ea6', '#f4f3f0', '#16171a', '#6ea8fe']) {
    it(`contains ${c}`, () => expect(css).toContain(c));
  }
  it('does not contain prototype navy', () => expect(css).not.toContain('#0b1020'));
  it('has distinct dark accents', () => {
    const get = (n: string) => css.match(new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`))![1];
    expect(get('acc-research')).toBe('#ffb547');
    expect(get('acc-blog')).toBe('#6ea8fe');
    expect(get('acc-book')).toBe('#ff7a8a');
    expect(new Set([get('acc-research'), get('acc-blog'), get('acc-book')]).size).toBe(3);
  });
});
