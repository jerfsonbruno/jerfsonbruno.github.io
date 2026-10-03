import { hasPhoneLike } from './helpers/privacy';
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { publications, talks, committees, projects, positions, education, awards, work, service } from '../src/data';

const dir = new URL('../src/data/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.yaml'));

describe('data privacy', () => {
  it('has yaml files', () => expect(files.length).toBeGreaterThanOrEqual(7));
  for (const f of files) {
    const raw = readFileSync(new URL(f, dir), 'utf8');
    it(`${f} has no phone, referee or foreign e-mails`, () => {
      expect(hasPhoneLike(raw.replace(/https?:\/\/\S+/g, '')), f).toBe(false);
      for (const d of ['@ufpe.br', '@uc.cl', '@uol.com.br', '@ufcg.edu.br']) expect(raw).not.toContain(d);
      const emails = raw.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? [];
      for (const e of emails) expect(e).toBe('jerfson35@gmail.com');
    });
  }
});

describe('data shape', () => {
  it('committees have only the 4 allowed keys', () => {
    expect(committees.length).toBeGreaterThan(0);
    for (const c of committees) expect(Object.keys(c).sort()).toEqual(['course', 'institution', 'title', 'year']);
  });
  it('publications have plausible years and authors', () => {
    expect(publications.length).toBeGreaterThan(0);
    for (const p of publications) {
      expect(p.year).toBeGreaterThanOrEqual(2000);
      expect(p.year).toBeLessThanOrEqual(2030);
      expect(p.authors.length).toBeGreaterThan(0);
    }
  });
  it('publication dates are ISO and match the year', () => {
    for (const p of publications) {
      if (p.date === undefined) continue;
      expect(p.date, p.title).toMatch(/^\d{4}(-\d{2}(-\d{2})?)?$/);
      expect(Number(p.date.slice(0, 4)), p.title).toBe(p.year);
    }
  });
  it('every L10n field has pt, en and es', () => {
    const bad: string[] = [];
    const isL10n = (v: any) => v && typeof v === 'object' && !Array.isArray(v) && ('pt' in v || 'en' in v || 'es' in v);
    const walk = (v: any, path: string) => {
      if (isL10n(v)) {
        for (const l of ['pt', 'en', 'es']) if (typeof v[l] !== 'string' || !v[l].trim()) bad.push(`${path}.${l}`);
      } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
      else if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], `${path}.${k}`);
    };
    walk({ projects, positions, education, awards, work, service, talks }, 'data');
    expect(bad).toEqual([]);
    expect(projects.length + positions.length + education.length + awards.length + work.length + service.length).toBeGreaterThan(20);
  });
});
