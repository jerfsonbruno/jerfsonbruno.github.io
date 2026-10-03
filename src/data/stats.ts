import type { Pub, Talk, Committee } from './types';

export function computeStats(d: { publications: Pub[]; talks: Talk[]; committees: Committee[] }) {
  return {
    articles: d.publications.filter((p) => p.type === 'article' || p.type === 'accepted').length,
    presentations: d.talks.filter((x) => x.kind === 'oral' || x.kind === 'poster').length,
    committees: d.committees.length,
  };
}
