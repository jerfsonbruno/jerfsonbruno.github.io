import { describe, it, expect } from 'vitest';
import { formatCitation } from '../src/lib/citation';

describe('formatCitation', () => {
  it('formats an article with volume/pages', () => {
    expect(formatCitation({
      type: 'article', year: 2023,
      authors: ['Jerfson Bruno do Nascimento Honório', 'Getúlio José Amorim do Amaral'],
      title: 'Unsupervised methods for size and shape',
      venue: 'Communications in Statistics – Simulation and Computation',
      details: '53, 5643–5658',
    })).toBe('Jerfson Bruno do Nascimento Honório, Getúlio José Amorim do Amaral. Unsupervised methods for size and shape. Communications in Statistics – Simulation and Computation, 53, 5643–5658, 2023.');
  });
  it('formats an accepted paper without details', () => {
    expect(formatCitation({ type: 'accepted', year: 2026, authors: ['A B', 'C D'], title: 'T', venue: 'JCGS (accepted)' }))
      .toBe('A B, C D. T. JCGS (accepted), 2026.');
  });
  it('formats a chapter with details', () => {
    expect(formatCitation({ type: 'chapter', year: 2018, authors: ['A B'], title: 'T', venue: 'Book, EDUEPB', details: 'v. 1, 301–305' }))
      .toBe('A B. T. Book, EDUEPB, v. 1, 301–305, 2018.');
  });
});
