import type { Logger } from '@buildplease/core/node';
import { type EmailTemplateConfig, renderEmailTemplate } from '@src-internal/email/render-email-template';
import { inject, injectable } from 'inversify';
import nodemailer, { type SendMailOptions, type Transporter } from 'nodemailer';

import type { ConfigurationController } from '@/configuration';
import type {
  EmailConfig,
  EmailDeliveryController,
  EmailMessage,
  EmailTemplate,
  EmailTemplateFormatter,
} from '@/email';
import { Symbols } from '@/symbols';

const LOG_PREFIX = '[Email]';

interface SmtpConfig {
  readonly host: string;
  readonly port: number;
  readonly secure: boolean;
  readonly user: string;
  readonly password: string;
}

@injectable()
export class EmailDeliveryControllerImpl implements EmailDeliveryController {
  private transporter?: Transporter;

  private readonly smtpConfig?: SmtpConfig;
  private readonly templates: EmailTemplateConfig;

  public constructor(
    @inject(Symbols.DI.Configuration.Controller)
    configuration: ConfigurationController,
    @inject(Symbols.DI.Logging.Logger)
    private readonly logger: Logger,
    @inject(Symbols.DI.Email.TemplateFormatter)
    private readonly formatter: EmailTemplateFormatter,
  ) {
    const email = configuration.email;
    this.templates = { templatesPath: email.templatesPath, globals: email.globals };
    this.smtpConfig = email.enabled ? makeSmtpConfig(email) : undefined;
  }

  // MARK: - Public

  public async send(message: EmailMessage | EmailTemplate): Promise<void> {
    if (!this.smtpConfig) {
      this.logger.debug(`${LOG_PREFIX} Sending skipped - disabled`);
      return;
    }

    const email = 'templatePath' in message ? await this.render(message) : message;

    try {
      await this.getTransporter(this.smtpConfig).sendMail(makeMailOptions(email));
    } catch (error) {
      this.logger.error(`${LOG_PREFIX} Send failed`, { error: error });
      throw error;
    }
  }

  // MARK: - Private

  private async render(template: EmailTemplate): Promise<EmailMessage> {
    try {
      return await renderEmailTemplate(template, this.templates, this.formatter);
    } catch (error) {
      this.logger.error(`${LOG_PREFIX} Render failed`, {
        error: error,
        details: { templatePath: template.templatePath },
      });
      throw error;
    }
  }

  private getTransporter(smtpConfig: SmtpConfig): Transporter {
    this.transporter ??= nodemailer.createTransport({
      host: smtpConfig.host,
      port: smtpConfig.port,
      secure: smtpConfig.secure,
      auth: {
        user: smtpConfig.user,
        pass: smtpConfig.password,
      },
    });

    return this.transporter;
  }
}

// MARK: - Private

function makeMailOptions(message: EmailMessage): SendMailOptions {
  return {
    to: message.to,
    from: message.from,
    subject: message.subject,
    html: message.html,
    ...(message.text === undefined ? {} : { text: message.text }),
    ...(message.replyTo === undefined ? {} : { replyTo: message.replyTo }),
  };
}

function makeSmtpConfig(config: EmailConfig): SmtpConfig {
  const smtp = config.smtp;

  if (!smtp.host) throw new Error(`${LOG_PREFIX} email.smtp.host is required when email is enabled`);
  if (!smtp.port) throw new Error(`${LOG_PREFIX} email.smtp.port is required when email is enabled`);
  if (smtp.secure === undefined) {
    throw new Error(`${LOG_PREFIX} email.smtp.secure is required when email is enabled`);
  }
  if (!smtp.user) throw new Error(`${LOG_PREFIX} email.smtp.user is required when email is enabled`);
  if (!smtp.password) {
    throw new Error(`${LOG_PREFIX} email.smtp.password is required when email is enabled`);
  }

  if (!Number.isInteger(smtp.port) || smtp.port <= 0) {
    throw new Error(`${LOG_PREFIX} email.smtp.port must be a positive integer`);
  }

  return {
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    user: smtp.user,
    password: smtp.password,
  };
}
