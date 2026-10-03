import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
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
  integrations: [mdx()],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
  vite: { plugins: [yaml()] },
});
