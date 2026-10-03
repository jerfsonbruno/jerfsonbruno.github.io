import { describe, it, expect } from 'vitest';
import { buildNav } from '../src/lib/nav';
import { t } from '../src/i18n';

describe('buildNav', () => {
  it('returns 6 localized items for es', () => {
    const nav = buildNav('es');
    expect(nav).toHaveLength(6);
    for (const i of nav) {
      expect(i.href.startsWith('/es/')).toBe(true);
      expect(i.label).toBe(t('es', `nav.${i.key}`));
    }
    expect(nav.map((i) => i.key)).toEqual(['research', 'publications', 'teaching', 'blog', 'book', 'about']);
  });
});
