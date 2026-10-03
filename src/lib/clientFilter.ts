import { normalize } from './text';

export type FilterEl = { title: string; summary: string; tags: string[] };

/** Same rule as `filterPosts`, for DOM-derived data on the client. */
export function matchesPost(el: FilterEl, opts: { query: string; tag: string }): boolean {
  const q = normalize(opts.query);
  return (!opts.tag || el.tags.includes(opts.tag)) &&
    (!q || normalize(el.title).includes(q) || normalize(el.summary).includes(q));
}
