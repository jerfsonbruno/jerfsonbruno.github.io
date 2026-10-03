/** The site owner, in full and abbreviated forms. */
export const ME = /Jerfson Bruno do Nascimento Honório|J\.\s?B\.\s?N\.\s?Honório/;

export function highlightAuthor(authors: string[], me: RegExp | string): { name: string; me: boolean }[] {
  return authors.map((name) => ({ name, me: typeof me === 'string' ? name === me : me.test(name) }));
}
