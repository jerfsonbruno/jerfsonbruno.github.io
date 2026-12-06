import type { Locale } from '../i18n';
import { normalize } from './text';

// `chapter` orders undated entries (book chapters) ascending.
export type Entry = {
  id: string; lang: Locale; translationKey: string; draft: boolean;
  date?: Date; tags?: string[]; title: string; summary: string; body: string;
  chapter?: number; cover?: string;
};

/** First Markdown image that is a static picture (GIFs are too heavy for cards). */
export function firstImage(md: string): string | undefined {
  for (const m of md.matchAll(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g)) if (!/\.gif$/i.test(m[1])) return m[1];
  return undefined;
}
export type Listed = { entry: Entry; fallback: boolean };

export function listForLocale(entries: Entry[], locale: Locale): Listed[] {
  const live = entries.filter((e) => !e.draft);
  const have = new Set(live.filter((e) => e.lang === locale).map((e) => e.translationKey));
  const out: Listed[] = live.filter((e) => e.lang === locale).map((entry) => ({ entry, fallback: false }));
  const others = new Map<string, Entry>();
  for (const e of live) {
    if (e.lang === locale || have.has(e.translationKey)) continue;
    const cur = others.get(e.translationKey);
    if (!cur || (e.lang === 'pt' && cur.lang !== 'pt')) others.set(e.translationKey, e);
  }
  for (const entry of others.values()) out.push({ entry, fallback: true });
  return out.sort((a, b) => {
    const [x, y] = [a.entry, b.entry];
    if (x.date && y.date) return y.date.getTime() - x.date.getTime();
    if (x.date) return -1;
    if (y.date) return 1;
    return (x.chapter ?? 0) - (y.chapter ?? 0);
  });
}

export function readingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function filterPosts(items: Listed[], opts: { query: string; tag: string }): Listed[] {
  const q = normalize(opts.query);
  return items.filter(({ entry }) =>
    (!opts.tag || (entry.tags ?? []).includes(opts.tag)) &&
    (!q || normalize(entry.title).includes(q) || normalize(entry.summary).includes(q)));
}

/** Up to `n` other posts for "Read also": shared tags first, then newest. */
export function relatedPosts(items: Listed[], current: Entry, n = 3): Listed[] {
  const mine = new Set(current.tags ?? []);
  const shared = (e: Entry) => (e.tags ?? []).filter((t) => mine.has(t)).length;
  return items
    .filter(({ entry }) => entry.translationKey !== current.translationKey)
    .map((it, i) => ({ it, i, s: shared(it.entry) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, n)
    .map(({ it }) => it);
}
