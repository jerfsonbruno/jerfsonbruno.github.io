import { describe, it, expect } from 'vitest';
import { searchDocs, plainText, type SearchDoc } from '../src/lib/search';

const docs: SearchDoc[] = [
  { kind: 'lesson', title: 'Limites: a ideia intuitiva', text: 'função se aproxima de um valor', url: '/a' },
  { kind: 'post', title: 'Testes de normalidade', text: 'outliers e limites de detecção', url: '/b' },
  { kind: 'publication', title: 'Unsupervised methods for size and shape', text: '', meta: 'Communications in Statistics', url: '/c' },
];

describe('searchDocs', () => {
  it('ignores accents and case', () => {
    expect(searchDocs(docs, 'FUNCAO').map((d) => d.url)).toEqual(['/a']);
  });
  it('requires every word', () => {
    expect(searchDocs(docs, 'limites outliers').map((d) => d.url)).toEqual(['/b']);
  });
  it('ranks title matches first', () => {
    expect(searchDocs(docs, 'limites').map((d) => d.url)).toEqual(['/a', '/b']);
  });
  it('matches meta (venue)', () => {
    expect(searchDocs(docs, 'communications').map((d) => d.url)).toEqual(['/c']);
  });
  it('returns nothing for an empty query', () => {
    expect(searchDocs(docs, '   ')).toEqual([]);
  });
});

describe('plainText', () => {
  it('drops math, html and link targets', () => {
    expect(plainText('Veja $x^2$ e $$\\int f$$ <b>aqui</b> [link](http://x.y) **forte**')).toBe('Veja e aqui link forte');
  });
});
