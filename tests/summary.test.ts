import { readdirSync, readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import yaml from 'js-yaml';

const dir = 'src/content/blog';
describe('blog summaries', () => {
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    it(`${f} has a clean summary`, () => {
      const fm = yaml.load(readFileSync(`${dir}/${f}`, 'utf8').split('---')[1]) as { summary?: string };
      const s = String(fm.summary ?? '');
      expect(s.length).toBeGreaterThan(0);
      expect(s.length).toBeLessThanOrEqual(200);
      expect(s).not.toMatch(/^[-*#]/);
      expect(s).not.toMatch(/\.\.\.$/);
    });
  }
});
