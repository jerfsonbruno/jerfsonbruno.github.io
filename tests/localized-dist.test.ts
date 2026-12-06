import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { visibleText } from './helpers/privacy';

const has = existsSync('dist/pt/sobre/index.html');
// Intentional English strings (conference/journal/talk titles) removed before checking.
const ALLOW = [
  'International Conference on Statistical Methods for Analyzing Engineering Data',
  'Introduction to the R Software',
];
const DENY = [
  'University of', 'Federal University', 'State University', 'Brazil', 'United Kingdom',
  'Teaching Degree', 'B.Sc.', 'Data Science', 'Thesis/dissertation:',
];

describe.skipIf(!has)('pt/es pages have no untranslated institution, place or course names', () => {
  for (const l of ['pt', 'es']) for (const p of ['sobre', 'cursos', 'pesquisa']) {
    it(`${l}/${p}`, () => {
      let text = visibleText(readFileSync(`dist/${l}/${p}/index.html`, 'utf8'));
      for (const a of ALLOW) text = text.split(a).join(' ');
      for (const w of DENY) expect(text, `${l}/${p} contains "${w}"`).not.toContain(w);
    });
  }
});
