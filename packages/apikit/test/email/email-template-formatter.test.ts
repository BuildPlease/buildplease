import { EmailTemplateFormatterImpl } from '@src-internal/email/email-template-formatter';
import { describe, expect, it } from 'vitest';

describe('EmailTemplateFormatter', () => {
  it('renders an EJS template with its data', async () => {
    const formatter = new EmailTemplateFormatterImpl();

    await expect(formatter.format('<p><%= name %></p>', { name: '<Ada>' })).resolves.toBe('<p>&lt;Ada&gt;</p>');
  });
});
