import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cvFor, listAvailableCvs, formatBytes } from '../src/lib/cv';

describe('cvFor', () => {
  it('falls back to EN', () => expect(cvFor('pt', ['cv_en_public.pdf'])).toEqual({ href: '/cv/cv_en_public.pdf', lang: 'en' }));
  it('prefers own locale', () => expect(cvFor('es', ['cv_es_public.pdf', 'cv_en_public.pdf'])).toEqual({ href: '/cv/cv_es_public.pdf', lang: 'es' }));
  it('null when empty', () => expect(cvFor('pt', [])).toBeNull());
  it('never offers the original', () => expect(cvFor('pt', ['cv_en.pdf'])).toBeNull());
  it('PT is not a fallback', () => expect(cvFor('en', ['cv_pt_public.pdf'])).toBeNull());
});
describe('listAvailableCvs', () => {
  it('lists only public CVs', () => {
    const d = mkdtempSync(join(tmpdir(), 'cv-'));
    for (const f of ['cv_en.pdf', 'cv_en_public.pdf', 'notes.txt', '.gitkeep']) writeFileSync(join(d, f), 'x');
    expect(listAvailableCvs(d)).toEqual(['cv_en_public.pdf']);
  });
  it('missing dir gives []', () => expect(listAvailableCvs('/nonexistent/xyz')).toEqual([]));
});
describe('formatBytes', () => {
  it.each([[0, '0 B'], [1023, '1023 B'], [1024, '1 KB'], [1536, '1.5 KB'], [1048576, '1 MB']])('%i', (n, s) => expect(formatBytes(n as number)).toBe(s));
});
