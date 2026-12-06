import { describe, it, expect } from 'vitest';
import { lessonPlan } from '../src/lib/plan';

describe('lessonPlan', () => {
  it('fills the planned slots with placeholders', () => {
    const p = lessonPlan(18, []);
    expect(p).toHaveLength(18);
    expect(p[0]).toEqual({ n: 1, slug: 'aula-01', ready: false });
    expect(p[17].slug).toBe('aula-18');
  });
  it('keeps published lessons in their slot and grows past the plan', () => {
    const p = lessonPlan(3, [{ n: 2, slug: '02-limites' }, { n: 5, slug: '05-x' }]);
    expect(p.map((x) => x.slug)).toEqual(['aula-01', '02-limites', 'aula-03', 'aula-04', '05-x']);
    expect(p.filter((x) => x.ready).map((x) => x.n)).toEqual([2, 5]);
  });
});
