process.env.TZ = 'America/Los_Angeles';
import { describe, it, expect } from 'vitest';
import { formatDate } from '../src/lib/date';

describe('formatDate', () => {
  const d = new Date('2026-10-02');
  it('en', () => expect(formatDate(d, 'en')).toContain('October 2, 2026'));
  it('pt', () => expect(formatDate(d, 'pt')).toContain('2 de outubro de 2026'));
  it('es', () => expect(formatDate(d, 'es')).toContain('2 de octubre de 2026'));
});
