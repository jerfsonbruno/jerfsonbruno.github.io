import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import sitemap from '@astrojs/sitemap';
import yaml from '@rollup/plugin-yaml';
import { LEGACY_MAP } from './scripts/legacy-map.mjs';

export default defineConfig({
  site: 'https://jerfsonbruno.github.io',
  i18n: {
    locales: ['pt', 'en', 'es'],
    defaultLocale: 'pt',
    routing: { prefixDefaultLocale: true },
  },
  redirects: LEGACY_MAP,
  integrations: [
    mdx(),
    sitemap({
      // Exclude the language-detect root redirect and the 404 page.
      filter: (page) => page !== 'https://jerfsonbruno.github.io/' && !page.includes('/404'),
      i18n: { defaultLocale: 'pt', locales: { pt: 'pt-BR', en: 'en-US', es: 'es-ES' } },
    }),
  ],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
  vite: { plugins: [yaml()] },
});
