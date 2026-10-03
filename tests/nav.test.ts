import { describe, it, expect } from 'vitest';
import { buildNav } from '../src/lib/nav';
import { t } from '../src/i18n';

describe('buildNav', () => {
  it('returns 6 localized items for es when the book is visible (default)', () => {
    const nav = buildNav('es');
    expect(nav).toHaveLength(6);
    for (const i of nav) {
      expect(i.href.startsWith('/es/')).toBe(true);
      expect(i.label).toBe(t('es', `nav.${i.key}`));
    }
    expect(nav.map((i) => i.key)).toEqual(['research', 'publications', 'teaching', 'blog', 'book', 'about']);
    expect(buildNav('es', { bookVisible: true })).toHaveLength(6);
  });
  it('omits the book when hidden', () => {
    const nav = buildNav('es', { bookVisible: false });
    expect(nav).toHaveLength(5);
    expect(nav.map((i) => i.href)).not.toContain('/es/livro/');
    expect(nav.map((i) => i.key)).not.toContain('book');
  });
});

import { homeHref } from '../src/lib/nav';
describe('homeHref', () => {
  it('points to the locale home', () => {
    expect(homeHref('pt')).toBe('/pt/');
    expect(homeHref('en')).toBe('/en/');
    expect(homeHref('es')).toBe('/es/');
  });
});
