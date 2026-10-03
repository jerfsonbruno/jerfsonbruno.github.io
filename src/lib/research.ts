import type { Project, Group } from '../data/types';

/** Team names are only shown when the project explicitly opts in. */
export function visibleTeam(p: Project): string[] {
  return p.showTeam === true ? (p.team ?? []) : [];
}

export function visibleGroups(groups: Group[] | undefined): Group[] {
  return groups ?? [];
}

export type StudentLevel = 'undergrad' | 'masters' | 'phd';
const LEVELS: StudentLevel[] = ['phd', 'masters', 'undergrad'];

/** Non-zero student counts in the order phd, masters, undergrad. */
export function studentCounts(s: Project['students']): [StudentLevel, number][] {
  return LEVELS.flatMap((l) => (s?.[l] ? [[l, s[l] as number] as [StudentLevel, number]] : []));
}
