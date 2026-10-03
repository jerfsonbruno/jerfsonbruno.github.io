/** Lowercase, strip diacritics, trim. Dependency-free; also used client-side. */
export function normalize(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
