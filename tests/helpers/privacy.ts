/** Detects phone-number-like strings without embedding any real number. */
export function visibleText(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ');
}

const PATTERNS: RegExp[] = [
  /\(\d{2}\)[\s-]*9?[\s-]?\d{4}[\s-]?\d{4}/, // (83) 9 1234-5678
  /\+55[\s-]*\(?\d{2}\)?[\s-]*9?[\s-]?\d{4}[\s-]?\d{4}/, // +55 83 ...
  /(?<!\d)9\d{4}-\d{4}(?!\d)/, // 91234-5678 (ISSNs have 4+4 digits)
  /(?<![\d.])\d{8,}(?![\d.])/, // long digit run (DOIs/years/ISSNs are shorter)
];

export function hasPhoneLike(text: string): boolean {
  return PATTERNS.some((re) => re.test(text));
}
