import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { isBookVisible } from '../src/lib/visibility';
import { book } from '../src/data';

describe('isBookVisible', () => {
  it('is true only when visible is not false', () => {
    expect(isBookVisible({ visible: true })).toBe(true);
    expect(isBookVisible({ visible: false })).toBe(false);
    expect(isBookVisible({} as { visible?: boolean })).toBe(true);
  });
});

describe.skipIf(!existsSync('dist'))('built output', () => {
  it('has no book pages while the book is hidden', () => {
    if (isBookVisible(book)) return;
    for (const l of ['pt', 'en', 'es']) expect(existsSync(`dist/${l}/livro`)).toBe(false);
  });
});
