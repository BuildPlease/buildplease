import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { LoggerImpl, resolveConfiguration } from '@buildplease/core/node';
import { EmailDeliveryControllerImpl } from '@src-internal/email/email-delivery-controller';
import { EmailTemplateFormatterImpl } from '@src-internal/email/email-template-formatter';
import nodemailer from 'nodemailer';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type EmailTemplate, EmailConfiguration } from '@/email';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const SMTP = { host: 'smtp.example.com', port: 587, secure: false, user: 'user', password: 'password' };

describe('EmailDeliveryController', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends the rendered HTML over SMTP', async () => {
    const sendMail = mockSmtp();

    const controller = await makeController(true);
    await controller.send({
      to: 'to@example.com',
      from: 'from@example.com',
      subject: 'Subject',
      html: '<p>Body</p>',
      replyTo: 'reply@example.com',
    });

    expect(sendMail).toHaveBeenCalledWith({
      to: 'to@example.com',
      from: 'from@example.com',
      subject: 'Subject',
      html: '<p>Body</p>',
      replyTo: 'reply@example.com',
    });
  });

  it('renders the primary or fallback template with globals and typed data', async ({ onTestFinished }) => {
    const directory = await mkdtemp(join(tmpdir(), 'apikit-email-'));
    onTestFinished(() => rm(directory, { recursive: true, force: true }));
    const sendMail = mockSmtp();
    const controller = await makeController(true, directory);
    const template = makeWelcomeTemplate({ data: { name: '<Ada>' } });

    await writeFile(join(directory, 'default.ejs'), '<%= globals.site %> welcomes <%= name %>');
    await controller.send(template);
    expect(sendMail).toHaveBeenCalledWith({
      from: 'from@example.com',
      to: 'to@example.com',
      subject: 'Welcome',
      html: 'Example welcomes &lt;Ada&gt;',
    });

    await writeFile(join(directory, 'welcome.ejs'), '<% throw new Error("Render failed") %>');
    await expect(controller.send(template)).rejects.toThrow('Render failed');
    expect(sendMail).toHaveBeenCalledTimes(1);

    await writeFile(join(directory, 'welcome.ejs'), 'Hello <%= name %>');
    await controller.send({ ...template, replyTo: 'reply@example.com' });
    expect(sendMail).toHaveBeenLastCalledWith({
      from: 'from@example.com',
      to: 'to@example.com',
      subject: 'Welcome',
      html: 'Hello &lt;Ada&gt;',
      replyTo: 'reply@example.com',
    });
  });

  it('logs and rejects missing and escaping templates before opening SMTP', async ({ onTestFinished }) => {
    const directory = await mkdtemp(join(tmpdir(), 'apikit-email-'));
    onTestFinished(() => rm(directory, { recursive: true, force: true }));
    const createTransport = vi.spyOn(nodemailer, 'createTransport');
    const logger = new LoggerImpl({ enabled: false });
    const logError = vi.spyOn(logger, 'error');
    const controller = await makeController(true, directory, logger);
    const template = makeWelcomeTemplate();

    await expect(controller.send(template)).rejects.toMatchObject({ code: 'ENOENT' });
    await symlink(import.meta.filename, join(directory, 'default.ejs'));
    await expect(controller.send(template)).rejects.toThrow('Invalid template path');
    await expect(controller.send({ ...template, templatePath: '../outside' })).rejects.toThrow('Invalid template path');
    expect(createTransport).not.toHaveBeenCalled();
    expect(logError).toHaveBeenCalledTimes(3);
    expect(logError).toHaveBeenLastCalledWith('[Email] Render failed', {
      error: expect.any(Error),
      details: { templatePath: '../outside' },
    });
  });

  it('sends nothing while email is disabled', async () => {
    const createTransport = vi.spyOn(nodemailer, 'createTransport');

    const controller = await makeController(false);
    await controller.send({ to: 'to@example.com', from: 'from@example.com', subject: 'S', html: '' });
    await controller.send(makeWelcomeTemplate());

    expect(createTransport).not.toHaveBeenCalled();
  });
});

function mockSmtp() {
  const sendMail = vi.fn(async () => ({}));
  vi.spyOn(nodemailer, 'createTransport').mockReturnValue({ sendMail: sendMail } as never);
  return sendMail;
}

async function makeController(
  enabled: boolean,
  templatesPath?: string,
  logger = new LoggerImpl({ enabled: false }),
): Promise<EmailDeliveryControllerImpl> {
  const email = await resolveConfiguration(EmailConfiguration, {
    enabled: enabled,
    templatesPath: templatesPath,
    globals: { site: 'Example' },
    smtp: SMTP,
  });
  const configuration = makeConfigurationControllerFixture({ email: email });

  return new EmailDeliveryControllerImpl(configuration, logger, new EmailTemplateFormatterImpl());
}

function makeWelcomeTemplate(input: Partial<EmailTemplate<{ name: string }>> = {}): EmailTemplate<{ name: string }> {
  return {
    data: { name: 'Ada' },
    recipient: 'to@example.com',
    sender: 'from@example.com',
    subject: 'Welcome',
    templatePath: 'welcome',
    fallbackPath: 'default.ejs',
    ...input,
  };
}
