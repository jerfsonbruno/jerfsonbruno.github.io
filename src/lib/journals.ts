import type { Journal, Sjr } from '../data/types';

const norm = (s: string) => s.replace(/-/g, '').toUpperCase();

export function findJournal(journals: Journal[], issn: string): Journal | undefined {
  const k = norm(issn);
  return journals.find((j) => j.issns.some((i) => norm(i) === k));
}

export function formatSjr(s: Sjr, locale: 'pt' | 'en' | 'es' = 'en'): string {
  const v = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(s.value);
  return `SJR ${v} · ${s.quartile} (${s.year})`;
}

export function hasMetrics(j?: Journal): boolean {
  return !!j && !!(j.sjr || j.qualis || j.jcr);
}

/** True if any journal of the listed article-type pubs has SJR/Qualis/JCR. */
export function anyMetrics(journals: Journal[], pubs: { type: string; issn?: string }[]): boolean {
  return pubs.some((p) => (p.type === 'article' || p.type === 'accepted') && !!p.issn && hasMetrics(findJournal(journals, p.issn)));
}
