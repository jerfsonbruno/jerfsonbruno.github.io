import { t, localePath, type Locale } from '../i18n';

export const NAV_KEYS = ['research', 'publications', 'teaching', 'blog', 'book', 'about', 'contact'] as const;
// Routes named after the keys, except publications/teaching/book which use the same slugs in every locale.
const SLUGS: Record<(typeof NAV_KEYS)[number], string> = {
  research: 'pesquisa',
  publications: 'publicacoes',
  teaching: 'cursos',
  blog: 'blog',
  book: 'livro',
  about: 'sobre',
  contact: 'contato',
};

export function buildNav(locale: Locale, opts: { bookVisible?: boolean } = {}): { key: string; href: string; label: string }[] {
  const { bookVisible = true } = opts;
  return NAV_KEYS.filter((key) => bookVisible || key !== 'book').map((key) => ({ key, href: localePath(locale, SLUGS[key]), label: t(locale, `nav.${key}`) }));
}

export function homeHref(locale: Locale): string {
  return localePath(locale, '');
}
