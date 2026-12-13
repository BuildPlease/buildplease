import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';

import type { EmailConfig, EmailMessage, EmailTemplate, EmailTemplateFormatter } from '@/email';

export type EmailTemplateConfig = Pick<EmailConfig, 'templatesPath' | 'globals'>;

export async function renderEmailTemplate(
  template: EmailTemplate,
  config: EmailTemplateConfig,
  formatter: EmailTemplateFormatter,
): Promise<EmailMessage> {
  const directory = await realpath(config.templatesPath);
  const source = await loadTemplate(directory, template.templatePath, template.fallbackPath);
  const html = await formatter.format(source, {
    globals: {
      generatedDate: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      ...config.globals,
    },
    ...template.data,
  });

  return {
    to: template.recipient,
    from: template.sender,
    subject: template.subject,
    html: html,
    replyTo: template.replyTo,
  };
}

async function loadTemplate(directory: string, name: string, fallback?: string): Promise<string> {
  if (name.includes('..')) throw new Error('[Email] Invalid template path');

  const file = name.endsWith('.ejs') ? name : `${name}.ejs`;
  try {
    const target = await realpath(path.join(directory, file));
    const relative = path.relative(directory, target);
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('[Email] Invalid template path');

    return await readFile(target, 'utf8');
  } catch (error) {
    if (fallback && error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return await loadTemplate(directory, fallback);
    }

    throw error;
  }
}
