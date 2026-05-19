const ESCAPED_UNICODE_PATTERN = /\\u([0-9a-fA-F]{4})/g;
const MOJIBAKE_PATTERN = /(?:Ã.|Â.|â€|â€™|â€œ|â€\x9d|â€“|â€”|â€¦)/;

// Decodes literal unicode escape sequences and repairs common UTF-8 mojibake.
export function decodeEscapedUnicode(value: string | null | undefined): string {
  if (!value) {
    return '';
  }

  const decoded = value.replace(ESCAPED_UNICODE_PATTERN, (_, hex: string) =>
    String.fromCharCode(Number.parseInt(hex, 16))
  );

  if (!MOJIBAKE_PATTERN.test(decoded)) {
    return decoded;
  }

  try {
    const repaired = new TextDecoder('utf-8').decode(
      Uint8Array.from(Array.from(decoded), (character) => character.charCodeAt(0) & 0xff)
    );

    return repaired.includes('\uFFFD') ? decoded : repaired;
  } catch {
    return decoded;
  }
}
