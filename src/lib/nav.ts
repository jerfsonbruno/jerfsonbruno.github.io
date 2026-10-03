import { t, localePath, type Locale } from '../i18n';

export const NAV_KEYS = ['research', 'publications', 'teaching', 'blog', 'book', 'about'] as const;
// Routes named after the keys, except publications/teaching/book which use the same slugs in every locale.
const SLUGS: Record<(typeof NAV_KEYS)[number], string> = {
  research: 'pesquisa',
  publications: 'publicacoes',
  teaching: 'ensino',
  blog: 'blog',
  book: 'livro',
  about: 'sobre',
};

export function buildNav(locale: Locale): { key: string; href: string; label: string }[] {
  return NAV_KEYS.map((key) => ({ key, href: localePath(locale, SLUGS[key]), label: t(locale, `nav.${key}`) }));
}
