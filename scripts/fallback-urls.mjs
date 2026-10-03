// Which /en/ and /es/ URLs are PT-only fallbacks (excluded from the sitemap).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SITE_URL = 'https://jerfsonbruno.github.io';
const LOCALES = ['pt', 'en', 'es'];

/** Pure rule: entry is rendered as a fallback in `locale` when no live entry of that locale shares its translationKey. */
export function isFallbackPage(entries, entry, locale) {
  if (entry.draft || entry.lang === locale) return false;
  return !entries.some((e) => !e.draft && e.lang === locale && e.translationKey === entry.translationKey);
}

function parse(dir, file) {
  const m = fs.readFileSync(path.join(dir, file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = m ? m[1] : '';
  const get = (k) => fm.match(new RegExp(`^${k}:\\s*["']?([^"'\\r\\n]*?)["']?\\s*$`, 'm'))?.[1];
  return { id: file.replace(/\.mdx?$/, ''), lang: get('lang'), translationKey: get('translationKey'), draft: get('draft') === 'true' };
}

export function fallbackUrls(root = ROOT) {
  const urls = [];
  for (const section of ['blog', 'livro']) {
    const dir = path.join(root, 'src/content', section);
    if (!fs.existsSync(dir)) continue;
    const entries = fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f)).map((f) => parse(dir, f));
    for (const locale of LOCALES) {
      const seen = new Set();
      for (const e of entries) {
        if (!isFallbackPage(entries, e, locale) || seen.has(e.translationKey)) continue;
        // listForLocale renders one page per translationKey (preferring pt)
        const pick = entries.filter((x) => !x.draft && x.translationKey === e.translationKey).sort((a, b) => (a.lang === 'pt' ? -1 : 1) - (b.lang === 'pt' ? -1 : 1))[0];
        seen.add(e.translationKey);
        urls.push(`${SITE_URL}/${locale}/${section}/${pick.id}/`);
      }
    }
  }
  return urls;
}
