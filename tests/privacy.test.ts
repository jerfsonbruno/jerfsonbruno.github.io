import { describe, it, expect } from 'vitest';
import { hasPhoneLike, visibleText } from './helpers/privacy';

describe('phone detector', () => {
  it('flags phone-like strings', () => {
    for (const s of ['(83) 9 1234-5678', '(83) 91234-5678', '+55 83 91234-5678', '83 91234-5678', '83912345678', 'Tel 91234-5678'])
      expect(hasPhoneLike(s), s).toBe(true);
  });
  it('ignores DOIs, years, ISSNs, ranges, dates', () => {
    for (const s of ['10.17713/ajs.v55i3.2274', '2023–2025', 'ISSN 1061-8600', '5643–5658', '2026-10-03', '#1a2b3c', 'port 4321', '10.1080/03610918.2023.2279999'])
      expect(hasPhoneLike(s), s).toBe(false);
  });
  it('visibleText drops tags, scripts and styles', () => {
    expect(hasPhoneLike(visibleText('<script>12345678901</script><a href="x/12345678">ok</a>'))).toBe(false);
  });
});
