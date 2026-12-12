/**
 * The plain text of a note, for previews. DOMParser builds an inactive document, so scripts
 * and image handlers inside the HTML never run.
 */
export const stripHtml = (html: string | null = ''): string => {
  // A space after each block keeps "<p>one</p><p>two</p>" from becoming "onetwo".
  const spaced = String(html ?? '').replace(/<\/(p|h[1-6]|li|blockquote|pre)>|<br\s*\/?>/gi, '$& ');
  const { body } = new DOMParser().parseFromString(spaced, 'text/html');
  return (body.textContent ?? '').replace(/\s+/g, ' ').trim();
};

export const truncate = (text: string, max = 120): string =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
