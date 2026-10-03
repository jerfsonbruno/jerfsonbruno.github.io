import { describe, it, expect } from 'vitest';
import { bookProgress, publishedChapterCount } from '../src/lib/book';
import type { Entry } from '../src/lib/posts';

const e = (o: Partial<Entry>): Entry => ({ id: 'x', lang: 'pt', translationKey: 'k', draft: false, title: 't', summary: 's', body: '', ...o });

describe('bookProgress', () => {
  it('computes percent and label', () => expect(bookProgress(10, 3)).toEqual({ percent: 30, label: '3 / 10' }));
  it('handles zero total', () => expect(bookProgress(0, 0)).toEqual({ percent: 0, label: '0 / 0' }));
  it('clamps published to total', () => expect(bookProgress(5, 9)).toEqual({ percent: 100, label: '5 / 5' }));
  it('clamps negative published', () => expect(bookProgress(10, -2)).toEqual({ percent: 0, label: '0 / 10' }));
  it('rounds percent', () => expect(bookProgress(3, 1).percent).toBe(33));
});

describe('publishedChapterCount', () => {
  it('excludes drafts', () => expect(publishedChapterCount([e({ translationKey: 'a' }), e({ translationKey: 'b', draft: true })])).toBe(1));
  it('counts a translated chapter once', () =>
    expect(publishedChapterCount([e({ translationKey: 'a' }), e({ translationKey: 'a', lang: 'en' })])).toBe(1));
  it('is 0 for empty', () => expect(publishedChapterCount([])).toBe(0));
});
