import { describe, it, expect } from 'vitest';
import { formatBibtex, bibKey, parseDetails } from '../src/lib/bibtex';
import { publications } from '../src/data';
import type { Pub } from '../src/data/types';

const cssc = publications.find((p) => p.doi === '10.1080/03610918.2023.2196384')!;

describe('parseDetails', () => {
  it('parses "53, 5643–5658"', () => expect(parseDetails('53, 5643–5658')).toEqual({ volume: '53', pages: '5643--5658' }));
  it('parses "55(3), 16–36"', () => expect(parseDetails('55(3), 16–36')).toEqual({ volume: '55', number: '3', pages: '16--36' }));
  it('parses "v. 1, 301–305" and "v. 9"', () => {
    expect(parseDetails('v. 1, 301–305')).toEqual({ volume: '1', pages: '301--305' });
    expect(parseDetails('v. 9')).toEqual({ volume: '9' });
  });
  it('parses pages only and empty', () => {
    expect(parseDetails('16-36')).toEqual({ pages: '16--36' });
    expect(parseDetails(undefined)).toEqual({});
  });
});

describe('bibKey', () => {
  it('is lowercase ASCII from surname, year and first title word', () => expect(bibKey(cssc)).toBe('honorio2024unsupervised'));
});

describe('formatBibtex', () => {
  it('formats the CSSC article', () => {
    const b = formatBibtex(cssc);
    expect(b).toContain('@article{honorio2024unsupervised,');
    expect(b).toContain('author = {Honório, Jerfson Bruno do Nascimento and Amaral, Getúlio José Amorim do}');
    expect(b).toContain('title = {Unsupervised methods for size and shape}');
    expect(b).toContain('journal = {Communications in Statistics – Simulation and Computation}');
    expect(b).toContain('year = {2024}');
    expect(b).toContain('number = {11}');
    expect(b).toContain('volume = {53}');
    expect(b).toContain('pages = {5643--5658}');
    expect(b).toContain('doi = {10.1080/03610918.2023.2196384}');
    expect(b).toContain('issn = {1532-4141}');
  });
  it('escapes special characters but keeps Unicode', () => {
    const p: Pub = { type: 'article', year: 2020, authors: ['Ana Gómez'], title: 'R&D 50% of {x}_y #1', venue: 'J' };
    const b = formatBibtex(p);
    expect(b).toContain('title = {R\\&D 50\\% of \\{x\\}\\_y \\#1}');
    expect(b).toContain('Gómez, Ana');
    expect(b).toContain('@article{gomez2020rd,');
  });
  it('uses the right entry types', () => {
    const base = { year: 2022, authors: ['A B'], title: 'T', venue: 'V' };
    expect(formatBibtex({ ...base, type: 'full-paper' })).toMatch(/^@inproceedings\{/);
    expect(formatBibtex({ ...base, type: 'abstract' })).toMatch(/^@inproceedings\{/);
    expect(formatBibtex({ ...base, type: 'chapter' })).toMatch(/^@incollection\{/);
    expect(formatBibtex({ ...base, type: 'ip' })).toMatch(/^@misc\{/);
  });
  it('handles every publication in the data without junk', () => {
    for (const p of publications) {
      const b = formatBibtex(p);
      expect(b).not.toMatch(/undefined|null|NaN/);
      expect(b.startsWith('@')).toBe(true);
    }
  });
  it('strips "(accepted)" from the journal and notes it', () => {
    const p: Pub = { type: 'accepted', year: 2026, authors: ['J. B. N. Honório'], title: 'A paper', venue: 'Journal of Computational and Graphical Statistics (accepted)' };
    const b = formatBibtex(p);
    expect(b).toContain('journal = {Journal of Computational and Graphical Statistics}');
    expect(b).toContain('note = {Accepted for publication}');
    expect(b).toContain('Honório, J. B. N.');
  });
});
