export type PlanItem = { n: number; slug: string; ready: boolean };

/**
 * Every lesson slot of a course: published lessons keep their own slug; the
 * remaining slots up to `planned` are "under construction" placeholders (aula-NN).
 */
export function lessonPlan(planned: number, published: { n: number; slug: string }[]): PlanItem[] {
  const byN = new Map(published.map((p) => [p.n, p.slug]));
  const last = Math.max(planned, ...published.map((p) => p.n), 0);
  return Array.from({ length: last }, (_, i) => {
    const n = i + 1;
    const slug = byN.get(n);
    return slug ? { n, slug, ready: true } : { n, slug: `aula-${String(n).padStart(2, '0')}`, ready: false };
  });
}
