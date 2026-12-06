import { normalize } from './text';

export type SearchKind = 'lesson' | 'course' | 'post' | 'publication' | 'page';
export interface SearchDoc { kind: SearchKind; title: string; text: string; url: string; meta?: string }

/** Markdown body to plain text for matching: drops code, math, HTML/SVG, links' URLs and markup. */
export function plainText(md: string, max = 2500): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]*\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/**
 * Every word of the query must appear (accents and case ignored).
 * Title hits rank first, then by how early the first word appears.
 */
export function searchDocs(docs: SearchDoc[], query: string, limit = 40): SearchDoc[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const scored: { doc: SearchDoc; score: number }[] = [];
  for (const doc of docs) {
    const title = normalize(doc.title);
    const hay = `${title} ${normalize(doc.meta ?? '')} ${normalize(doc.text)}`;
    if (!words.every((w) => hay.includes(w))) continue;
    const inTitle = words.filter((w) => title.includes(w)).length;
    scored.push({ doc, score: inTitle * 1000 - hay.indexOf(words[0]) / 1000 });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.doc);
}
