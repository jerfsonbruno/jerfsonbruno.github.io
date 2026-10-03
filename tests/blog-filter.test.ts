import { describe, it, expect } from 'vitest';
import { matchesPost } from '../src/lib/clientFilter';

const el = { title: 'Introdução à Estatística', summary: 'Visão geral de R', tags: ['R', 'Estatística'] };

describe('matchesPost', () => {
  it('empty query and tag match everything', () => expect(matchesPost(el, { query: '', tag: '' })).toBe(true));
  it('matches title ignoring accents and case', () => expect(matchesPost(el, { query: 'INTRODUCAO', tag: '' })).toBe(true));
  it('matches summary', () => expect(matchesPost(el, { query: 'visao', tag: '' })).toBe(true));
  it('no match on query', () => expect(matchesPost(el, { query: 'zzz', tag: '' })).toBe(false));
  it('tag only', () => expect(matchesPost(el, { query: '', tag: 'R' })).toBe(true));
  it('nonexistent tag is false', () => expect(matchesPost(el, { query: '', tag: 'Python' })).toBe(false));
  it('both apply', () => {
    expect(matchesPost(el, { query: 'visao', tag: 'R' })).toBe(true);
    expect(matchesPost(el, { query: 'visao', tag: 'Python' })).toBe(false);
    expect(matchesPost(el, { query: 'zzz', tag: 'R' })).toBe(false);
  });
});
