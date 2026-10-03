import type { Pub } from '../data/types';

export interface Details { volume?: string; number?: string; pages?: string }

/** Parses "53, 5643–5658", "55(3), 16–36", "v. 1, 301–305", "v. 9" or just pages. Pages use "--". */
export function parseDetails(details?: string): Details {
  if (!details) return {};
  const d = details.trim();
  const out: Details = {};
  const m = d.match(/^(?:v\.\s*)?(\d+)(?:\s*\((\d+)\))?(?:\s*,\s*(.+))?$/i);
  let pages: string | undefined;
  if (m && (m[3] !== undefined || /^v\./i.test(d) || m[2] !== undefined || !/^\d+\s*[-–—]/.test(d))) {
    out.volume = m[1];
    if (m[2]) out.number = m[2];
    pages = m[3];
  } else pages = d;
  if (pages && /\d/.test(pages)) out.pages = pages.trim().replace(/\s*[-–—]+\s*/g, '--');
  return out;
}

const ascii = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** Naive surname = last token (particles such as "de la" are out of scope). */
const surname = (a: string) => a.trim().split(/\s+/).pop() ?? '';

export function bibKey(pub: Pub): string {
  const word = pub.title.trim().split(/\s+/)[0] ?? '';
  return `${ascii(surname(pub.authors[0] ?? ''))}${pub.year}${ascii(word)}`;
}

/** Strips the trailing "(accepted)" marker kept in the data. */
export function cleanVenue(venue: string): string {
  return venue.replace(/\s*\(accepted\)\s*$/i, '');
}

const esc = (s: string) => s.replace(/[&%_#{}]/g, (c) => '\\' + c);

function lastFirst(a: string): string {
  const parts = a.trim().split(/\s+/);
  if (parts.length < 2) return a.trim();
  return `${parts[parts.length - 1]}, ${parts.slice(0, -1).join(' ')}`;
}

export function formatBibtex(pub: Pub): string {
  const type = pub.type === 'article' || pub.type === 'accepted' ? 'article'
    : pub.type === 'chapter' ? 'incollection'
    : pub.type === 'ip' ? 'misc' : 'inproceedings';
  const venueField = type === 'article' ? 'journal' : type === 'misc' ? 'howpublished' : 'booktitle';
  const det = parseDetails(pub.details);
  const fields: [string, string | undefined][] = [
    ['author', pub.authors.map(lastFirst).map(esc).join(' and ')],
    ['title', esc(pub.title)],
    [venueField, esc(cleanVenue(pub.venue))],
    ['year', String(pub.year)],
    ['volume', det.volume],
    ['number', det.number],
    ['pages', det.pages],
    ['doi', pub.doi],
    ['issn', pub.issn],
    ['note', pub.type === 'accepted' ? 'Accepted for publication' : undefined],
  ];
  const body = fields.filter(([, v]) => v).map(([k, v]) => `  ${k} = {${v}}`).join(',\n');
  return `@${type}{${bibKey(pub)},\n${body}\n}`;
}
