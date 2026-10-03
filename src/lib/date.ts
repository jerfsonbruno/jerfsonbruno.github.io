import type { Locale } from '../i18n';

const TAGS: Record<Locale, string> = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };

/** Content dates are UTC midnight; format in UTC so the day never shifts. */
export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(TAGS[locale], { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}

/** "outubro de 2026" / "October 2026" for an ISO date (UTC). */
export function formatMonthYear(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(TAGS[locale], { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
}
