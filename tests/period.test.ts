import { describe, it, expect } from 'vitest';
import { formatPeriod } from '../src/lib/period';

describe('formatPeriod', () => {
  it.each([
    ['Aug/2026', 'pt', 'ago/2026'],
    ['May/2026–Aug/2026', 'pt', 'mai/2026–ago/2026'],
    ['Jun–Dec/2019', 'es', 'jun–dic/2019'],
    ['Aug/2026–present', 'es', 'ago/2026–actual'],
    ['2023–present', 'pt', '2023–atual'],
    ['2022–2026', 'en', '2022–2026'],
    ['Aug/2026–present', 'en', 'Aug/2026–present'],
  ] as const)('%s (%s)', (i, l, o) => expect(formatPeriod(i, l)).toBe(o));
  it('passes unknown words through', () => {
    const r = formatPeriod('Mar 2020 to Jan 2021', 'pt');
    expect(r).toContain('2020'); expect(r).toContain('2021');
  });
});
