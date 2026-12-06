import { readFileSync, existsSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8').toLowerCase();

describe('design tokens', () => {
  for (const c of ['#0e0f11', '#17191c', '#2a2d32', '#f2f0eb', '#9a9ea6', '#6ea8fe']) {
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
  it('defines --on-accent once (4.5:1 on amber)', () => {
    expect(css.match(/--on-accent:\s*#1a1200/g)?.length).toBe(1);
  });
  it('is dark-only: no light theme and no theme switching', () => {
    expect(css).not.toContain('prefers-color-scheme');
    expect(css).not.toContain('data-theme');
    expect(css).toMatch(/color-scheme:\s*dark/);
    expect(existsSync('src/components/ThemeToggle.astro')).toBe(false);
  });
  it('Hero uses no blue accent and no hard-coded on-accent colour', () => {
    const hero = readFileSync('src/components/Hero.astro', 'utf8');
    expect(hero).not.toContain('--acc-blog');
    expect(hero.toLowerCase()).not.toContain('#1a1200');
  });
  it('declares a true italic Source Serif 4 face and ships the file', () => {
    expect(css).toMatch(/@font-face\s*\{[^}]*source-serif-4-latin-wght-italic\.woff2[^}]*font-style:\s*italic[^}]*\}/);
    expect(existsSync('public/fonts/source-serif-4-latin-wght-italic.woff2')).toBe(true);
  });
  it('disables synthesized font styles on body', () => {
    expect(readFileSync('src/styles/global.css', 'utf8')).toMatch(/font-synthesis:\s*none/);
  });
});
