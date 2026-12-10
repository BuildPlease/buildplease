import ejs from 'ejs';
import { injectable } from 'inversify';

import type { EmailTemplateFormatter } from '@/email';

@injectable()
export class EmailTemplateFormatterImpl implements EmailTemplateFormatter {
  public async format(template: string, data: object): Promise<string> {
    return ejs.render(template, { ...data });
  }
}
