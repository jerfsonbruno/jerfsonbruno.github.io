import type { Locale } from '../i18n';
import { localePath } from '../i18n';
import { listForLocale, type Entry } from './posts';

export type FeedItem = { title: string; link: string; pubDate: Date; description: string };

/** Feed items for a locale: drafts excluded, newest first, absolute links (PT-only posts link under the locale, like the lists). */
export function buildFeedItems(entries: Entry[], locale: Locale, siteUrl: string): FeedItem[] {
  return listForLocale(entries, locale)
    .filter(({ entry }) => entry.date)
    .map(({ entry }) => ({
      title: entry.title,
      link: new URL(localePath(locale, `blog/${entry.id}`), siteUrl).href,
      pubDate: entry.date as Date,
      description: entry.summary,
    }));
}
