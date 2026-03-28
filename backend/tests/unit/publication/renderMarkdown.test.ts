import { sanitizeRenderedHtml } from '../../../src/publication/markdownSanitizer.js';

describe('sanitizeRenderedHtml', () => {
  it('removes unsafe script tags from rendered html', () => {
    const input = '<h1>Hello</h1><script>alert("xss")</script>';

    const sanitized = sanitizeRenderedHtml(input);

    expect(sanitized).toContain('<h1>Hello</h1>');
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).not.toContain('alert("xss")');
  });
});
