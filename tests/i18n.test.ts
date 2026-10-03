import { describe, it, expect } from 'vitest';
import { t, translate, localePath, switchLocalePath, detectLocale } from '../src/i18n';

describe('i18n', () => {
  it('translates nav.blog', () => {
    expect(t('en', 'nav.blog')).toBe('Blog');
    expect(t('es', 'nav.blog')).toBe('Blog');
    expect(t('pt', 'nav.blog')).toBe('Blog');
  });
  it('falls back to PT when missing in locale', () => {
    const dicts = { pt: { a: { b: 'pt-b' } }, en: {}, es: {} } as any;
    expect(translate(dicts, 'en', 'a.b')).toBe('pt-b');
  });
  it('returns the key when missing everywhere', () => {
    expect(t('en', 'no.such.key')).toBe('no.such.key');
  });
  it('builds locale paths', () => {
    expect(localePath('es', '/livro')).toBe('/es/livro/');
    expect(localePath('en', '/blog')).toBe('/en/blog/');
  });
  it('switches locale prefix', () => {
    expect(switchLocalePath('/en/blog/openia/', 'pt')).toBe('/pt/blog/openia/');
  });
  it('detects locale', () => {
    expect(detectLocale(['fr-FR', 'es-MX'])).toBe('es');
    expect(detectLocale(['pt-BR'])).toBe('pt');
    expect(detectLocale(['de'])).toBe('pt');
    expect(detectLocale([])).toBe('pt');
  });
});
