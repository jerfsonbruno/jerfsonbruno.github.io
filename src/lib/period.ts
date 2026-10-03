import type { Locale } from '../i18n';

const MONTHS: Record<Locale, string[]> = {
  pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
const EN = MONTHS.en;
const PRESENT: Record<Locale, string> = { pt: 'atual', en: 'present', es: 'actual' };

/** Localizes English month abbreviations and "present" in CV period strings; unknown tokens pass through. */
export function formatPeriod(period: string, locale: Locale): string {
  return period.replace(/[A-Za-z]+/g, (w) => {
    if (w.toLowerCase() === 'present') return PRESENT[locale];
    const i = EN.findIndex((m) => m === w);
    return i >= 0 ? MONTHS[locale][i] : w;
  });
}
