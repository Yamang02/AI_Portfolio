import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ResumeContact } from './index';

describe('ResumeContact', () => {
  it('keeps public links and the profile link while omitting unavailable email UI', () => {
    const html = renderToStaticMarkup(<ResumeContact links={[{ label: 'Portfolio', url: 'https://example.org' }]} />);

    expect(html).toContain('aria-label="프로필"');
    expect(html).toContain('Portfolio');
    expect(html).not.toContain('lucide-mail');
    expect(html).not.toContain('_printEmail_');
    expect(html).not.toContain('@');
  });

  it('shows explicit email input only when one is supplied', () => {
    const html = renderToStaticMarkup(<ResumeContact links={[]} email="contact@example.org" />);

    expect(html).toContain('lucide-mail');
    expect(html).toContain('contact@example.org');
  });
});
