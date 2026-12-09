/**
 * Sanitizes plain-text search input by removing control characters, angle brackets,
 * and clamping excessive length. React escapes JSX text by default; this adds
 * defense-in-depth for search and filter inputs.
 */
export function sanitizeSearchQuery(input: string, maxLength = 80): string {
  let cleaned = '';
  for (const ch of input) {
    const code = ch.charCodeAt(0);
    if (code < 32 || code === 127 || ch === '<' || ch === '>') {
      continue;
    }
    cleaned += ch;
  }
  return cleaned.trimStart().slice(0, maxLength);
}

export function isValidLanguageCode(value: unknown): value is 'en' | 'hi' | 'mr' {
  return value === 'en' || value === 'hi' || value === 'mr';
}
