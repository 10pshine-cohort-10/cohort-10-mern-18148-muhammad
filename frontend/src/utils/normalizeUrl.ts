/** Returns a safe link address, or null. "example.com" becomes "https://example.com". */
export const normalizeUrl = (input: string): string | null => {
  const value = input.trim();
  if (!value || /\s/.test(value)) return null;
  // "localhost:3000" has a colon but no scheme; digits after the colon mean it is a port.
  const hasScheme = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(value);
  if (!hasScheme) return `https://${value}`;
  return /^(https?|mailto):/i.test(value) ? value : null;
};
