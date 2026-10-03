import type { OpenAlexInfo } from '../data/types';

/** Rebuilds the abstract text from OpenAlex's `abstract_inverted_index` (word -> positions). */
export function abstractFromInvertedIndex(idx: Record<string, number[]> | null | undefined): string {
  if (!idx) return '';
  const slots: [number, string][] = [];
  for (const [word, positions] of Object.entries(idx)) for (const p of positions) slots.push([p, word]);
  return slots.sort((a, b) => a[0] - b[0]).map((s) => s[1]).join(' ');
}

const normDoi = (d: string) => d.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').toLowerCase();

export function infoForDoi(openalex: Record<string, OpenAlexInfo>, doi?: string): OpenAlexInfo | undefined {
  if (!doi) return undefined;
  const k = normDoi(doi);
  const key = Object.keys(openalex).find((x) => normDoi(x) === k);
  return key ? openalex[key] : undefined;
}
