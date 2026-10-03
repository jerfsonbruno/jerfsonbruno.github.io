import type { Talk } from '../data/types';

export type TalkYear = { year: number; items: Talk[] };

/** Conference presentations (oral/poster) grouped by year, newest first; source order kept within a year. */
export function presentationsByYear(talks: Talk[]): TalkYear[] {
  const pres = talks.filter((x) => x.kind === 'oral' || x.kind === 'poster');
  const years = [...new Set(pres.map((x) => x.year))].sort((a, b) => b - a);
  return years.map((year) => ({ year, items: pres.filter((x) => x.year === year) }));
}
