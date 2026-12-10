import type { EmailMessage } from './email-message';

export interface EmailDeliveryController {
  /**
   * @description Sends an email over SMTP. Does nothing while email is disabled.
   * @param message - Email with its rendered HTML.
   * @returns Resolves when the SMTP server accepts the email.
   */
  send(message: EmailMessage): Promise<void>;
}
