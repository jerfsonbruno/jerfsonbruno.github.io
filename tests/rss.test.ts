import { describe, it, expect } from 'vitest';
import { buildFeedItems } from '../src/lib/rss';
import type { Entry } from '../src/lib/posts';

const e = (id: string, lang: 'pt' | 'en', key: string, date: string, draft = false): Entry =>
  ({ id, lang, translationKey: key, draft, date: new Date(date), title: `T ${id}`, summary: `S ${id}`, body: '' });
const entries = [e('a', 'pt', 'a', '2020-01-01'), e('b', 'pt', 'b', '2021-01-01'), e('d', 'pt', 'd', '2022-01-01', true), e('b-en', 'en', 'b', '2021-06-01')];

describe('buildFeedItems', () => {
  it('excludes drafts, sorts desc, absolute links', () => {
    const r = buildFeedItems(entries, 'pt', 'https://x.test');
    expect(r.map((i) => i.title)).toEqual(['T b', 'T a']);
    expect(r[0]).toEqual({ title: 'T b', link: 'https://x.test/pt/blog/b/', pubDate: new Date('2021-01-01'), description: 'S b' });
  });
  it('uses the localized entry or the PT fallback link', () => {
    const r = buildFeedItems(entries, 'en', 'https://x.test');
    expect(r.map((i) => i.link)).toEqual(['https://x.test/en/blog/b-en/', 'https://x.test/en/blog/a/']);
  });
});
