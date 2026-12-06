import { getCollection } from 'astro:content';
import { firstImage, type Entry } from './posts';

export async function getBlogEntries(): Promise<Entry[]> {
  return (await getCollection('blog')).map((e) => ({
    id: e.id, lang: e.data.lang, translationKey: e.data.translationKey, draft: e.data.draft,
    date: e.data.date, tags: e.data.tags, title: e.data.title, summary: e.data.summary,
    body: e.body ?? '', cover: e.data.cover ?? firstImage(e.body ?? ''),
  }));
}

export async function getBookEntries(): Promise<Entry[]> {
  return (await getCollection('livro')).map((e) => ({
    id: e.id, lang: e.data.lang, translationKey: e.data.translationKey, draft: e.data.draft,
    title: e.data.title, summary: e.data.summary, chapter: e.data.chapter, body: e.body ?? '',
  }));
}
