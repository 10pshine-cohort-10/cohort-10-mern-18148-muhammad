import DOMPurify from 'dompurify';

// The same allow-list as the backend (PR-07). Saved HTML is cleaned again before it is shown.
const ALLOWED_TAGS = [
  'p',
  'h1',
  'h2',
  'h3',
  'strong',
  'em',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
  'a',
  'br',
];

export const sanitizeHtml = (html?: string | null): string =>
  DOMPurify.sanitize(html ?? '', { ALLOWED_TAGS, ALLOWED_ATTR: ['href', 'target', 'rel'] });
