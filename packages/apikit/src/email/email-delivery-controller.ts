import type { EmailMessage } from '@/email/email-message';
import type { EmailTemplate } from '@/email/email-template';

export interface EmailDeliveryController {
  /**
   * @description Sends an email over SMTP. Does nothing while email is disabled.
   * @param message - Rendered email or a template with its data.
   * @returns Resolves when the SMTP server accepts the email.
   */
  send(message: EmailMessage | EmailTemplate): Promise<void>;
}
