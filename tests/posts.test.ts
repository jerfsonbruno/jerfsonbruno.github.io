import { describe, it, expect } from 'vitest';
import { listForLocale, readingMinutes, filterPosts, relatedPosts, type Entry } from '../src/lib/posts';
import { normalize } from '../src/lib/text';

const e = (o: Partial<Entry> & { id: string }): Entry => ({
  lang: 'pt', translationKey: o.id, draft: false, title: o.id, summary: '', body: '', ...o,
});

describe('listForLocale', () => {
  it('falls back to PT-only post with fallback:true', () => {
    const r = listForLocale([e({ id: 'a' })], 'en');
    expect(r).toHaveLength(1);
    expect(r[0].fallback).toBe(true);
  });
  it('prefers the locale translation', () => {
    const r = listForLocale([e({ id: 'a' }), e({ id: 'a-en', lang: 'en', translationKey: 'a' })], 'en');
    expect(r.map((x) => x.entry.id)).toEqual(['a-en']);
    expect(r[0].fallback).toBe(false);
  });
  it('prefers PT among fallbacks', () => {
    const r = listForLocale([e({ id: 'x-es', lang: 'es', translationKey: 'x' }), e({ id: 'x' })], 'en');
    expect(r.map((x) => x.entry.id)).toEqual(['x']);
  });
  it('never lists drafts', () => {
    for (const l of ['pt', 'en', 'es'] as const) {
      expect(listForLocale([e({ id: 'd', draft: true })], l)).toEqual([]);
    }
  });
  it('sorts by date desc', () => {
    const r = listForLocale([
      e({ id: 'old', date: new Date('2020-01-01') }),
      e({ id: 'new', date: new Date('2024-01-01') }),
    ], 'pt');
    expect(r.map((x) => x.entry.id)).toEqual(['new', 'old']);
  });
  it('sorts undated by chapter asc', () => {
    const r = listForLocale([e({ id: 'c2', chapter: 2 }), e({ id: 'c1', chapter: 1 })], 'pt');
    expect(r.map((x) => x.entry.id)).toEqual(['c1', 'c2']);
  });
});

describe('readingMinutes', () => {
  it('rounds up, min 1', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes('a '.repeat(401))).toBe(3);
  });
});

describe('filterPosts', () => {
  const items = listForLocale([e({ id: 'm', title: 'Máxima curvatura', tags: ['R'] }), e({ id: 'n', title: 'Outro', tags: ['Python'] })], 'pt');
  it('matches ignoring accents/case', () => {
    expect(filterPosts(items, { query: 'maxima', tag: '' }).map((x) => x.entry.id)).toEqual(['m']);
  });
  it('filters by tag', () => {
    expect(filterPosts(items, { query: '', tag: 'R' }).map((x) => x.entry.id)).toEqual(['m']);
  });
  it('no match', () => {
    expect(filterPosts(items, { query: 'zzz', tag: '' })).toEqual([]);
  });
});

describe('normalize', () => {
  it('lowercases and strips diacritics', () => {
    expect(normalize('  Máxima Curvatura ')).toBe('maxima curvatura');
  });
});

import { firstImage } from '../src/lib/posts';
describe('firstImage', () => {
  it('returns the first static image', () => {
    expect(firstImage('text ![a](/x/a.gif) and ![b](/x/b.png "t") ![c](/x/c.jpg)')).toBe('/x/b.png');
  });
  it('is undefined without images', () => expect(firstImage('no images here')).toBeUndefined());
});

describe('relatedPosts', () => {
  const items = [
    e({ id: 'a', tags: ['R'] }), e({ id: 'b', tags: ['IA'] }), e({ id: 'c', tags: ['R', 'IA'] }), e({ id: 'd' }),
  ].map((entry) => ({ entry, fallback: false }));
  it('puts posts sharing tags first, keeps order otherwise, skips the current one', () => {
    expect(relatedPosts(items, items[2].entry, 3).map((x) => x.entry.id)).toEqual(['a', 'b', 'd']);
    expect(relatedPosts(items, items[0].entry, 2).map((x) => x.entry.id)).toEqual(['c', 'b']);
  });
});
