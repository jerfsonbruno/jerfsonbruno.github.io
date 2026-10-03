import type { Pub } from '../data/types';

/** "Autor1, Autor2. Título. Venue, detalhes, ano." (DOI is rendered as a separate link). */
export function formatCitation(pub: Pub): string {
  const tail = [pub.venue, pub.details, String(pub.year)].filter(Boolean).join(', ');
  return `${pub.authors.join(', ')}. ${pub.title}. ${tail}.`;
}
