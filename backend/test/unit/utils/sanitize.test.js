const { expect } = require('chai');
const { sanitizeContent } = require('../../../src/utils/sanitize');

describe('sanitizeContent', () => {
  it('removes <script> tags and their content', () => {
    const result = sanitizeContent('<p>Hello</p><script>alert(1)</script>');

    expect(result).to.equal('<p>Hello</p>');
    expect(result).to.not.include('alert');
  });

  it('removes inline event handlers such as onerror and onclick', () => {
    const result = sanitizeContent(
      '<p onclick="steal()">Hi</p><a href="https://a.com" onmouseover="x()">link</a>'
    );

    expect(result).to.not.include('onclick');
    expect(result).to.not.include('onmouseover');
    expect(result).to.include('Hi');
  });

  it('removes <img onerror=...> entirely (img is not allowed)', () => {
    const result = sanitizeContent('<img src=x onerror="alert(1)">text');

    expect(result).to.equal('text');
  });

  it('removes javascript: links but keeps the text', () => {
    const result = sanitizeContent('<a href="javascript:alert(1)">click</a>');

    expect(result).to.not.include('javascript:');
    expect(result).to.include('click');
  });

  it('removes iframes and style tags', () => {
    expect(sanitizeContent('<iframe src="https://evil.com"></iframe>ok')).to.equal('ok');
    expect(sanitizeContent('<style>body{display:none}</style>ok')).to.equal('ok');
  });

  it('keeps every allowed formatting tag', () => {
    const html =
      '<h1>T</h1><h2>T</h2><h3>T</h3><p><strong>b</strong><em>i</em><u>u</u><s>s</s><br /></p>' +
      '<ul><li>a</li></ul><ol><li>b</li></ol><blockquote>q</blockquote><pre><code>c</code></pre>';

    expect(sanitizeContent(html)).to.equal(html);
  });

  it('keeps safe links and adds rel="noopener noreferrer"', () => {
    const result = sanitizeContent('<a href="https://example.com" target="_blank">site</a>');

    expect(result).to.include('href="https://example.com"');
    expect(result).to.include('rel="noopener noreferrer"');
  });

  it('allows mailto links', () => {
    expect(sanitizeContent('<a href="mailto:a@b.com">mail</a>')).to.include('mailto:a@b.com');
  });

  it('removes style attributes and class attributes', () => {
    const result = sanitizeContent('<p style="color:red" class="x">Hi</p>');

    expect(result).to.equal('<p>Hi</p>');
  });

  it('returns an empty string for empty, null or undefined input', () => {
    expect(sanitizeContent('')).to.equal('');
    expect(sanitizeContent(null)).to.equal('');
    expect(sanitizeContent(undefined)).to.equal('');
  });
});
