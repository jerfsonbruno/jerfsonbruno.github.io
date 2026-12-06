import { hasPhoneLike, visibleText } from './helpers/privacy';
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
  it('publications footnote present iff any journal has metrics', async () => {
    const { journals } = await import('../src/data');
    const { hasMetrics } = await import('../src/lib/journals');
    const { default: pt } = await import('../src/i18n/pt.json');
    const html = readFileSync('dist/pt/publicacoes/index.html', 'utf8');
    const frag = (pt as any).pub.footnote.slice(0, 30);
    if (journals.some((j) => hasMetrics(j))) expect(html).toContain(frag);
    else expect(html).not.toContain(frag);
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
    const bad = /@ufpe\.br|@uc\.cl|@uol\.com\.br/;
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      expect(bad.test(text), f).toBe(false);
      if (f.endsWith('.html')) expect(hasPhoneLike(visibleText(text)), f).toBe(false);
      const emails = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? [];
      for (const e of emails) {
        if (/\.(png|jpe?g|svg|webp|woff2?)$/i.test(e)) continue; // e.g. image@2x.png
        expect(['jerfson35@gmail.com', 'jerfson.bruno@upe.br'], f).toContain(e);
      }
    }
  });
});

dist('home link', () => {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : e.name === 'index.html' || e.name.endsWith('.html') ? [`${d}/${e.name}`] : []));
  it('every built page has a labelled link to its locale home', () => {
    const pages = walk('dist').filter((f) => f !== 'dist/index.html' && f !== 'dist/404.html');
    let checked = 0;
    for (const f of pages) {
      const html = readFileSync(f, 'utf8');
      if (/http-equiv="refresh"/i.test(html)) continue;
      const loc = f.split('/')[1];
      const re = new RegExp(`<a[^>]*href="/${loc}/"[^>]*>[\\s\\S]*?</a>`, 'g');
      const links = html.match(re) ?? [];
      expect(links.some((a) => /aria-label="Jerfson Bruno[^"]*"/.test(a) && /<svg/.test(a) && a.replace(/<svg[\s\S]*?<\/svg>/, '').replace(/<[^>]*>/g, '').trim() === ''), f).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });
  it('404 brand links to /pt/ with house icon', () => {
    const html = readFileSync('dist/404.html', 'utf8');
    const m = html.match(/<a[^>]*class="brand"[^>]*>[\s\S]*?<\/a>/);
    expect(m && /href="\/pt\/"/.test(m[0]) && /aria-label="Jerfson Bruno/.test(m[0]) && /<svg/.test(m[0])).toBeTruthy();
    expect(m![0].replace(/<svg[\s\S]*?<\/svg>/, '').replace(/<[^>]*>/g, '').trim()).toBe('');
  });
});
