// Run manually: `node scripts/fetch-openalex.mjs`
// Fetches OpenAlex metadata (abstract, keywords, citations, open access) for every
// article/accepted publication with a DOI in src/data/publications.yaml and caches it
// in src/data/openalex.json (committed). The build never calls the API; re-run this
// script (and commit the JSON) when you want fresher numbers.
// Open API, no key and no e-mail. A 404 stores only { fetchedAt }; any other HTTP error aborts
// without touching the file.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
// publications.yaml is a flat list of items; a tiny line parser avoids an extra dependency.
const pubs = readFileSync(new URL('src/data/publications.yaml', root), 'utf8')
  .split(/^- /m).slice(1)
  .map((blk) => Object.fromEntries([...blk.matchAll(/^\s*(type|doi):\s*(\S+)\s*$/gm)].map((m) => [m[1], m[2]])));
const dois = [...new Set(pubs.filter((p) => (p.type === 'article' || p.type === 'accepted') && p.doi).map((p) => p.doi))].sort();

const SELECT = 'id,abstract_inverted_index,keywords,topics,cited_by_count,open_access,primary_location,publication_date,biblio';

function abstractFromInvertedIndex(idx) {
  if (!idx) return '';
  const slots = [];
  for (const [w, ps] of Object.entries(idx)) for (const p of ps) slots.push([p, w]);
  return slots.sort((a, b) => a[0] - b[0]).map((s) => s[1]).join(' ');
}

const out = {};
const today = new Date().toISOString().slice(0, 10);
for (const doi of dois) {
  const res = await fetch(`https://api.openalex.org/works/doi:${doi}?select=${SELECT}`);
  if (res.status === 404) { console.log(`No OpenAlex record yet: ${doi}`); out[doi] = { fetchedAt: today }; continue; }
  if (!res.ok) { console.error(`HTTP ${res.status} for ${doi}; file not written.`); process.exit(1); }
  const w = await res.json();
  const e = { fetchedAt: today };
  if (w.id) e.openalexId = w.id.replace('https://openalex.org/', '');
  const abstract = abstractFromInvertedIndex(w.abstract_inverted_index);
  if (abstract) e.abstract = abstract;
  const kw = (w.keywords ?? []).map((k) => k.display_name).filter(Boolean);
  if (kw.length) e.keywords = kw;
  const tp = (w.topics ?? []).map((k) => k.display_name).filter(Boolean);
  if (tp.length) e.topics = tp;
  if (Number.isInteger(w.cited_by_count)) e.citedBy = w.cited_by_count;
  if (w.open_access) {
    e.oa = { isOa: !!w.open_access.is_oa };
    if (w.open_access.oa_status) e.oa.status = w.open_access.oa_status;
    if (w.open_access.oa_url) e.oa.url = w.open_access.oa_url;
  }
  const pub = w.primary_location?.source?.host_organization_name;
  if (pub) e.publisher = pub;
  if (w.publication_date) e.publicationDate = w.publication_date;
  const b = w.biblio ?? {};
  const biblio = {};
  if (b.volume) biblio.volume = b.volume;
  if (b.issue) biblio.issue = b.issue;
  if (b.first_page) biblio.firstPage = b.first_page;
  if (b.last_page) biblio.lastPage = b.last_page;
  if (Object.keys(biblio).length) e.biblio = biblio;
  out[doi] = e;
}
writeFileSync(new URL('src/data/openalex.json', root), JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote ${Object.keys(out).length} entries.`);
