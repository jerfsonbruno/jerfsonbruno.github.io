import type { Locale } from '../i18n';

const TAGS: Record<Locale, string> = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };

/** Content dates are UTC midnight; format in UTC so the day never shifts. */
export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(TAGS[locale], { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}
