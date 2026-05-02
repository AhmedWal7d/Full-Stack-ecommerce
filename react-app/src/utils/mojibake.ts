/**
 * Fixes UTF-8 text that was incorrectly decoded as Latin-1 (common API bug).
 */
export function repairUtf8Field(value: string): string {
  if (!value || !/[ÂÃØÙÚÛÜÝÞß]/.test(value)) {
    return value
  }
  try {
    const bytes = new Uint8Array(value.length)
    for (let i = 0; i < value.length; i += 1) {
      bytes[i] = value.charCodeAt(i) & 0xff
    }
    return new TextDecoder('utf-8').decode(bytes)
  } catch {
    return value
  }
}
