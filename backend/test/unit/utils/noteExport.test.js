const { expect } = require('chai');
const { htmlToBlocks } = require('../../../src/utils/noteExport');

describe('noteExport.htmlToBlocks', () => {
  it('turns headings, paragraphs and lists into blocks', () => {
    const blocks = htmlToBlocks(
      '<h2>Title</h2><p>Hello <strong>world</strong></p><ul><li>a</li><li>b</li></ul><ol><li>x</li></ol>'
    );

    expect(blocks.map(({ type, text }) => [type, text])).to.deep.equal([
      ['heading', 'Title'],
      ['paragraph', 'Hello world'],
      ['bullet', 'a'],
      ['bullet', 'b'],
      ['number', 'x'],
    ]);
    expect(blocks[0].level).to.equal(2);
  });

  it('numbers ordered lists and handles nesting', () => {
    const blocks = htmlToBlocks('<ol><li>one</li><li>two<ul><li>inner</li></ul></li></ol>');

    expect(blocks.map((block) => block.number)).to.deep.equal([1, 2, 1]);
    expect(blocks[2]).to.include({ type: 'bullet', level: 2, text: 'inner' });
  });

  it('keeps quotes and code apart from normal text', () => {
    const blocks = htmlToBlocks(
      '<blockquote><p>wise</p></blockquote><p>plain</p><pre><code>x = 1</code></pre>'
    );

    expect(blocks.map((block) => block.type)).to.deep.equal(['quote', 'paragraph', 'code']);
  });

  it('decodes entities and ignores empty or missing content', () => {
    expect(htmlToBlocks('<p>a &amp; b &lt;c&gt; &#8364;</p>')[0].text).to.equal('a & b <c> €');
    expect(htmlToBlocks('')).to.deep.equal([]);
    expect(htmlToBlocks(null)).to.deep.equal([]);
  });
});
