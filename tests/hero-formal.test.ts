import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';

const has = existsSync('dist/pt/index.html');
describe.skipIf(!has)('formal hero (dist)', () => {
  for (const l of ['pt', 'en', 'es']) {
    it(`${l}: name-only h1, no greeting, no emoji, no typewriter`, () => {
      const html = readFileSync(`dist/${l}/index.html`, 'utf8');
      const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1].replace(/<[^>]+>/g, '').trim();
      expect(h1).toBe('Jerfson Bruno');
      expect(html).not.toMatch(/Olá|Hi, I'm|Hola, soy/);
      const hero = html.match(/<div class="hero[\s\S]*?<div class="stats|<div class="hero[\s\S]*?<\/ul>[\s\S]*?<\/div>\s*<\/div>/)?.[0] ?? '';
      expect(hero.length).toBeGreaterThan(200);
      expect(hero).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(html).not.toMatch(/class="type"|data-phrases|typewriter/);
      const dict = JSON.parse(readFileSync(`src/i18n/${l}.json`, 'utf8'));
      expect(dict.home.role).not.toMatch(/efetivo|tenured|titular|planta/i);
      expect(dict.home.lead).toContain('UPE');
      const k = { pt: ['Empresário', 'tamanho e forma', 'imagens'], en: ['Entrepreneur', 'size and shape', 'image'], es: ['Empresario', 'tamaño y forma', 'imágenes'] }[l]!;
      expect(dict.home.role.toLowerCase()).toContain(k[0].toLowerCase());
      expect(dict.home.lead).toContain(k[1]);
      expect(dict.home.lead).toContain(k[2]);
      expect(html.toLowerCase()).toContain(k[0].toLowerCase());
      expect(html).toContain(k[1]);
    });
  }
});

describe.skipIf(!has)('home without research section (dist)', () => {
  for (const l of ['pt', 'en', 'es']) {
    it(`${l}: no #pesquisa section and no research h2`, () => {
      const html = readFileSync(`dist/${l}/index.html`, 'utf8');
      expect(html).not.toMatch(/id="pesquisa"/);
      expect(html).not.toMatch(/<h2[^>]*>\s*(Pesquisa|Research|Investigación)\s*<\/h2>/);
      expect(html).not.toMatch(/Estatística espacial|Spatial statistics|Estadística espacial/);
    });
  }
});
