import { EmailTemplateFormatterImpl } from '@src-internal/email/email-template-formatter';
import { describe, expect, it } from 'vitest';

describe('EmailTemplateFormatter', () => {
  const sut = new EmailTemplateFormatterImpl();

  it('when a template is formatted, then its data is HTML-escaped', async () => {
    const html = await sut.format('<p><%= name %></p>', { name: '<Ada>' });

    expect(html).toBe('<p>&lt;Ada&gt;</p>');
  });
});
