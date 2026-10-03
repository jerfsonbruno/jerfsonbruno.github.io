import type { Entry } from './posts';

export function bookProgress(total: number, published: number): { percent: number; label: string } {
  if (total <= 0) return { percent: 0, label: '0 / 0' };
  const p = Math.min(Math.max(published, 0), total);
  return { percent: Math.round((p / total) * 100), label: `${p} / ${total}` };
}

// Distinct translationKeys among live chapters, so a translated chapter counts once.
export function publishedChapterCount(entries: Entry[]): number {
  return new Set(entries.filter((e) => !e.draft).map((e) => e.translationKey)).size;
}
