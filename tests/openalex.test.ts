import { describe, it, expect } from 'vitest';
import { abstractFromInvertedIndex, infoForDoi } from '../src/lib/openalex';
import { openalex, publications } from '../src/data';

describe('abstractFromInvertedIndex', () => {
  it('orders words by position', () => {
    expect(abstractFromInvertedIndex({ world: [1], Hello: [0], again: [2] })).toBe('Hello world again');
  });
  it('returns empty string for empty or undefined', () => {
    expect(abstractFromInvertedIndex({})).toBe('');
    expect(abstractFromInvertedIndex(undefined as any)).toBe('');
    expect(abstractFromInvertedIndex(null as any)).toBe('');
  });
  it('handles words that occur at several positions', () => {
    expect(abstractFromInvertedIndex({ the: [0, 3], cat: [1], sat: [2], mat: [4] })).toBe('the cat sat the mat');
  });
});

describe('infoForDoi', () => {
  const data = { '10.1/abc': { fetchedAt: '2026-10-03' } };
  it('finds regardless of case and doi.org prefix', () => {
    expect(infoForDoi(data, '10.1/ABC')).toEqual({ fetchedAt: '2026-10-03' });
    expect(infoForDoi(data, 'https://doi.org/10.1/abc')).toBeDefined();
  });
  it('returns undefined when missing', () => {
    expect(infoForDoi(data, '10.9/x')).toBeUndefined();
    expect(infoForDoi(data, undefined)).toBeUndefined();
  });
});

describe('openalex.json data', () => {
  it('has DOI keys and valid entries', () => {
    for (const [doi, v] of Object.entries(openalex)) {
      expect(doi).toMatch(/^10\.\d{4,9}\/\S+$/);
      expect(Number.isNaN(Date.parse(v.fetchedAt))).toBe(false);
      if (v.citedBy !== undefined) { expect(Number.isInteger(v.citedBy)).toBe(true); expect(v.citedBy).toBeGreaterThanOrEqual(0); }
    }
  });
  it('covers every article/accepted DOI', () => {
    for (const p of publications.filter((x) => (x.type === 'article' || x.type === 'accepted') && x.doi)) expect(openalex[p.doi!]).toBeDefined();
  });
});
