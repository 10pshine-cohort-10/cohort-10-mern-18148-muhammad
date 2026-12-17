const ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

/**
 * Markdown for the HTML our editor produces. The input has already been cleaned by
 * sanitizeContent, so only the allow-listed tags can appear.
 */
const htmlToMarkdown = (html) =>
  html
    .replace(/<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/g, '\n```\n$1\n```\n')
    .replace(/<ol[^>]*>([\s\S]*?)<\/ol>/g, (_match, items) => {
      let number = 0;
      return `${items.replace(/<li[^>]*>/g, () => `${(number += 1)}. `)}\n`;
    })
    .replace(/<li[^>]*>/g, '- ')
    .replace(
      /<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g,
      (_match, quote) =>
        `\n${quote
          .replace(/<\/p>\s*<p>/g, '\n')
          .replace(/<\/?p>/g, '')
          .replace(/^/gm, '> ')}\n\n`
    )
    .replace(/<h([1-3])[^>]*>/g, (_match, level) => `${'#'.repeat(Number(level))} `)
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
    .replace(/<\/?strong>/g, '**')
    .replace(/<\/?em>/g, '*')
    .replace(/<\/?s>/g, '~~')
    .replace(/<\/?code>/g, '`')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<p>([\s\S]*?)<\/p>(?=<\/li>)/g, '$1')
    .replace(/<\/li>/g, '\n')
    .replace(/<\/(p|h[1-3])>/g, '\n\n')
    .replace(/<[^<>]+>/g, '') // <u> and list wrappers have no Markdown form
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity])
    .replace(/\n{3,}/g, '\n\n')
    .trim();

module.exports = { htmlToMarkdown };
