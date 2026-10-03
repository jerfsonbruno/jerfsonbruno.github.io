import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['pt', 'en', 'es']);

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(), date: z.coerce.date(), tags: z.array(z.string()),
    lang, translationKey: z.string(), draft: z.boolean().default(false), summary: z.string(),
  }),
});

const livro = defineCollection({
  loader: glob({ base: './src/content/livro', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(), chapter: z.number(),
    lang, translationKey: z.string(), draft: z.boolean().default(true), summary: z.string(),
  }),
});

export const collections = { blog, livro };
