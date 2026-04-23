const ESCAPED_UNICODE_PATTERN = /\\u([0-9a-fA-F]{4})/g;

// Decodes literal unicode escape sequences (e.g. "\\u00e9") into readable characters.
export function decodeEscapedUnicode(value: string | null | undefined): string {
  if (!value) {
    return '';
  }

  return value.replace(ESCAPED_UNICODE_PATTERN, (_, hex: string) =>
    String.fromCharCode(Number.parseInt(hex, 16))
  );
}
