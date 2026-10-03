import { describe, it, expect } from 'vitest';
import { highlightAuthor, ME } from '../src/lib/authors';

describe('highlightAuthor', () => {
  it('flags the full name and the abbreviated form', () => {
    const r = highlightAuthor(['Jerfson Bruno do Nascimento Honório', 'Ana Silva', 'J. B. N. Honório'], ME);
    expect(r.map((x) => x.me)).toEqual([true, false, true]);
    expect(r[1].name).toBe('Ana Silva');
  });
  it('accepts a string and keeps order', () => {
    expect(highlightAuthor(['A', 'B'], 'B')).toEqual([{ name: 'A', me: false }, { name: 'B', me: true }]);
  });
  it('handles empty input', () => expect(highlightAuthor([], ME)).toEqual([]));
});
