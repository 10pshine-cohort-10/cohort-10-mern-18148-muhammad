const sanitizeHtml = require('sanitize-html');

// Allow-list for the rich text editor. Anything else (script, style, iframe, img,
// onclick=..., javascript: links) is removed, which prevents stored XSS.
const OPTIONS = {
  allowedTags: [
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
  ],
  allowedAttributes: { a: ['href', 'target', 'rel'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags: {
    // Links that open a new tab must not be able to control the opener page.
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, rel: 'noopener noreferrer' },
    }),
  },
};

/** Cleans HTML coming from the rich text editor. Returns '' for empty input. */
const sanitizeContent = (html) => (html ? sanitizeHtml(html, OPTIONS) : '');

module.exports = { sanitizeContent };
