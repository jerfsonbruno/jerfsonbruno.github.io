import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Locale } from '../i18n';

const PUBLIC_RE = /^cv_(pt|en|es)_public\.pdf$/;

/** Only `cv_<locale>_public.pdf` is ever offered; the original CV never is. */
export function cvFor(locale: Locale, available: string[]): { href: string; lang: Locale } | null {
  for (const lang of [locale, 'en'] as Locale[]) {
    const name = `cv_${lang}_public.pdf`;
    if (available.includes(name)) return { href: `/cv/${name}`, lang };
  }
  return null;
}

export function listAvailableCvs(dir = 'public/cv'): string[] {
  try {
    return readdirSync(dir).filter((f) => PUBLIC_RE.test(f));
  } catch {
    return [];
  }
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const u = n < 1024 * 1024 ? [1024, 'KB'] : [1024 * 1024, 'MB'];
  return `${parseFloat((n / (u[0] as number)).toFixed(1))} ${u[1]}`;
}

export function cvSize(href: string): string {
  try {
    return formatBytes(statSync(join('public', href)).size);
  } catch {
    return '';
  }
}
