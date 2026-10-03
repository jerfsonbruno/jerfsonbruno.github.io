import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { LOCALES, t, type Locale } from '../../i18n';
import { getBlogEntries } from '../../lib/collections';
import { buildFeedItems } from '../../lib/rss';

export function getStaticPaths() {
  return LOCALES.map((locale: Locale) => ({ params: { locale }, props: { locale } }));
}

export async function GET(context: APIContext) {
  const { locale } = context.props as { locale: Locale };
  const site = context.site!.href;
  return rss({
    title: 'Jerfson Bruno — Blog',
    description: t(locale, 'rss.description'),
    site,
    items: buildFeedItems(await getBlogEntries(), locale, site),
    customData: `<language>${{ pt: 'pt-BR', en: 'en-US', es: 'es-ES' }[locale]}</language>`,
  });
}
