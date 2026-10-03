import { describe, it, expect } from 'vitest';
import { publications, journals } from '../src/data';
import { findJournal, formatSjr, hasMetrics, anyMetrics } from '../src/lib/journals';

describe('journal helpers', () => {
  const js = [{ id: 'x', title: 'X', issns: ['1061-8600', '1537-2715'] }];
  it('findJournal ignores hyphens and case', () => {
    expect(findJournal(js, '10618600')?.id).toBe('x');
    expect(findJournal([{ id: 'y', title: 'Y', issns: ['1026-597X'] }], '1026-597x')?.id).toBe('y');
    expect(findJournal(js, '0000-0000')).toBeUndefined();
  });
  it('formatSjr', () => {
    expect(formatSjr({ value: 0.331, quartile: 'Q3', year: 2024, url: 'https://www.scimagojr.com/x' })).toBe('SJR 0.331 · Q3 (2024)');
    expect(formatSjr({ value: 1.3, quartile: 'Q1', year: 2025, url: 'https://www.scimagojr.com/x' })).toBe('SJR 1.300 · Q1 (2025)');
  });
  it('formatSjr is locale-aware', () => {
    const s = { value: 1.333, quartile: 'Q1' as const, year: 2025, url: 'https://www.scimagojr.com/x' };
    expect(formatSjr(s, 'pt')).toBe('SJR 1,333 · Q1 (2025)');
    expect(formatSjr(s, 'es')).toBe('SJR 1,333 · Q1 (2025)');
    expect(formatSjr(s, 'en')).toBe('SJR 1.333 · Q1 (2025)');
  });
  it('hasMetrics', () => {
    expect(hasMetrics(undefined)).toBe(false);
    expect(hasMetrics(js[0])).toBe(false);
    expect(hasMetrics({ ...js[0], jcr: { value: 2.1, year: 2024, source: 's' } })).toBe(true);
  });
});

describe('journal data', () => {
  it('articles have doi and a resolvable issn', () => {
    const arts = publications.filter((p) => p.type === 'article' || p.type === 'accepted');
    expect(arts.length).toBe(4);
    for (const p of arts) {
      expect(p.doi).toMatch(/^10\.\d{4,9}\/\S+$/);
      expect(p.issn && findJournal(journals, p.issn)).toBeTruthy();
    }
  });
  it('metrics are well-formed when present', () => {
    for (const j of journals) {
      if (j.sjr) {
        expect(j.sjr.value).toBeGreaterThan(0);
        expect(['Q1', 'Q2', 'Q3', 'Q4']).toContain(j.sjr.quartile);
        expect(j.sjr.year).toBeGreaterThanOrEqual(2020);
        expect(j.sjr.year).toBeLessThanOrEqual(2030);
        expect(j.sjr.url.startsWith('https://www.scimagojr.com/')).toBe(true);
      }
      if (j.qualis) for (const k of ['value', 'quadrennium', 'source'] as const) expect(j.qualis[k]).toBeTruthy();
      if (j.jcr) { expect(j.jcr.value).toBeGreaterThan(0); expect(j.jcr.year).toBeGreaterThan(2000); expect(j.jcr.source).toBeTruthy(); }
    }
  });
});

describe('anyMetrics', () => {
  const js = [{ id: 'x', title: 'X', issns: ['1061-8600'] }, { id: 'y', title: 'Y', issns: ['1026-597X'], qualis: { value: 'A1', quadrennium: '2017-2020' } }] as any;
  it('is false without metrics, true with', () => {
    expect(anyMetrics(js, [{ type: 'article', issn: '1061-8600' }])).toBe(false);
    expect(anyMetrics(js, [{ type: 'article', issn: '1026-597X' }])).toBe(true);
    expect(anyMetrics(js, [{ type: 'chapter', issn: '1026-597X' }])).toBe(false);
  });
  it('current data: footnote shown iff any journal has metrics', () => {
    expect(anyMetrics(journals, publications)).toBe(journals.some((j) => hasMetrics(j)));
  });
});
