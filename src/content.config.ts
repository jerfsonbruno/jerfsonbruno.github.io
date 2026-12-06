import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['pt', 'en', 'es']);

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(), date: z.coerce.date(), tags: z.array(z.string()),
    lang, translationKey: z.string(), draft: z.boolean().default(false), summary: z.string(),
    /** Card image; defaults to the first static image in the post. */
    cover: z.string().optional(),
  }),
});

const livro = defineCollection({
  loader: glob({ base: './src/content/livro', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(), chapter: z.number(),
    lang, translationKey: z.string(), draft: z.boolean().default(true), summary: z.string(),
  }),
});

// Course lessons: src/content/cursos/<course-id>/NN-slug.md (Portuguese only).
const aulas = defineCollection({
  loader: glob({ base: './src/content/cursos', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(), lesson: z.number(), summary: z.string(),
    goals: z.array(z.string()).default([]),
    list: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, livro, aulas };
