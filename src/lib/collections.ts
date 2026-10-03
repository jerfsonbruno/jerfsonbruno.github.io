import { getCollection } from 'astro:content';
import type { Entry } from './posts';

export async function getBlogEntries(): Promise<Entry[]> {
  return (await getCollection('blog')).map((e) => ({
    id: e.id, lang: e.data.lang, translationKey: e.data.translationKey, draft: e.data.draft,
    date: e.data.date, tags: e.data.tags, title: e.data.title, summary: e.data.summary,
    body: e.body ?? '',
  }));
}
