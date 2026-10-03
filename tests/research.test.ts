import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { visibleTeam, visibleGroups, studentCounts } from '../src/lib/research';
import type { Project, Group } from '../src/data/types';

const base: Project = {
  title: { pt: 'a', en: 'a', es: 'a' }, institution: 'X', period: '2023–present', funding: 'CNPq',
  role: { pt: 'm', en: 'm', es: 'm' }, status: 'ongoing', startYear: 2023, coordinator: 'C',
  support: { pt: 'Bolsa', en: 'Scholarship', es: 'Beca' }, team: ['Ana', 'Bob'],
};

describe('visibleTeam', () => {
  it('is empty unless showTeam is true', () => {
    expect(visibleTeam(base)).toEqual([]);
    expect(visibleTeam({ ...base, showTeam: false })).toEqual([]);
    expect(visibleTeam({ ...base, showTeam: true })).toEqual(['Ana', 'Bob']);
    expect(visibleTeam({ ...base, showTeam: true, team: undefined })).toEqual([]);
  });
});

describe('visibleGroups', () => {
  it('returns [] for an empty or missing list', () => {
    expect(visibleGroups([])).toEqual([]);
    expect(visibleGroups(undefined)).toEqual([]);
    const g = { name: { pt: 'g', en: 'g', es: 'g' }, institution: 'I', role: { pt: 'r', en: 'r', es: 'r' } } as Group;
    expect(visibleGroups([g])).toEqual([g]);
  });
});

describe('studentCounts', () => {
  it('lists non-zero levels PhD first', () => {
    expect(studentCounts({ undergrad: 1, masters: 1, phd: 4 })).toEqual([['phd', 4], ['masters', 1], ['undergrad', 1]]);
    expect(studentCounts({ phd: 2, masters: 0 })).toEqual([['phd', 2]]);
    expect(studentCounts(undefined)).toEqual([]);
  });
});

describe.skipIf(!existsSync('dist/pt/pesquisa/index.html'))('built pesquisa page', () => {
  it('does not leak team names', () => {
    expect(readFileSync('dist/pt/pesquisa/index.html', 'utf8')).not.toContain('Marc Genton');
  });
});
