import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
// @ts-expect-error plain mjs helper
import { isFallbackPage, fallbackUrls } from '../scripts/fallback-urls.mjs';

const pt = { id: 'a', lang: 'pt', translationKey: 'a', draft: false };
const en = { id: 'a-en', lang: 'en', translationKey: 'a', draft: false };

describe('isFallbackPage', () => {
  it('PT-only entry is fallback in en/es, not in pt', () => {
    expect(isFallbackPage([pt], pt, 'en')).toBe(true);
    expect(isFallbackPage([pt], pt, 'es')).toBe(true);
    expect(isFallbackPage([pt], pt, 'pt')).toBe(false);
  });
  it('real translation is not fallback in that locale, still in the other', () => {
    expect(isFallbackPage([pt, en], pt, 'en')).toBe(false);
    expect(isFallbackPage([pt, en], pt, 'es')).toBe(true);
  });
  it('draft translation does not count, draft entries are ignored', () => {
    expect(isFallbackPage([pt, { ...en, draft: true }], pt, 'en')).toBe(true);
    expect(isFallbackPage([{ ...pt, draft: true }], { ...pt, draft: true }, 'en')).toBe(false);
  });
  it('fallbackUrls lists PT-only blog posts for en and es', () => {
    const urls: string[] = fallbackUrls();
    const slug = readdirSync('src/content/blog').find((f) => f.endsWith('.md'))!.replace(/\.md$/, '');
    expect(urls).toContain(`https://jerfsonbruno.github.io/en/blog/${slug}/`);
    expect(urls).not.toContain(`https://jerfsonbruno.github.io/pt/blog/${slug}/`);
  });
});

const hasDist = existsSync('dist/sitemap-0.xml');
describe.skipIf(!hasDist)('built fallback pages (requires a prior npm run build)', () => {
  it('canonicalises to PT, noindex, and is absent from the sitemap', () => {
    const slug = readdirSync('src/content/blog').find((f) => f.endsWith('.md') && !/lang: (en|es)/.test(readFileSync(`src/content/blog/${f}`, 'utf8')))!.replace(/\.md$/, '');
    const html = readFileSync(`dist/en/blog/${slug}/index.html`, 'utf8');
    expect(html).toContain(`rel="canonical" href="https://jerfsonbruno.github.io/pt/blog/${slug}/"`);
    expect(html).toContain('content="noindex, follow"');
    expect(readFileSync('dist/sitemap-0.xml', 'utf8')).not.toContain(`/en/blog/${slug}/`);
  });
});
