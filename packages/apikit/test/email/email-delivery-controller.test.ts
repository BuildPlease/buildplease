import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { type Logger, LoggerImpl, resolveConfiguration } from '@buildplease/core/node';
import { EmailDeliveryControllerImpl } from '@src-internal/email/email-delivery-controller';
import { EmailTemplateFormatterImpl } from '@src-internal/email/email-template-formatter';
import nodemailer from 'nodemailer';
import { type Mock, type MockInstance, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type EmailTemplate, EmailConfiguration } from '@/email';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const SMTP = { host: 'smtp.example.com', port: 587, secure: false, user: 'user', password: 'password' };

describe('EmailDeliveryController', () => {
  let directory: string;
  let logger: Logger;
  let errorSpy: MockInstance<Logger['error']>;
  let sendMailSpy: Mock<() => Promise<object>>;
  let createTransportSpy: MockInstance;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'apikit-email-'));
    logger = new LoggerImpl({ enabled: false });
    errorSpy = vi.spyOn(logger, 'error');
    sendMailSpy = vi.fn(async () => ({}));
    createTransportSpy = vi.spyOn(nodemailer, 'createTransport').mockReturnValue({ sendMail: sendMailSpy } as never);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(directory, { recursive: true, force: true });
  });

  it('when a message is sent, then it goes over SMTP as it is', async () => {
    const sut = await makeSut(true, directory, logger);
    const message = {
      to: 'to@example.com',
      from: 'from@example.com',
      subject: 'Subject',
      html: '<p>Body</p>',
      replyTo: 'reply@example.com',
    };

    await sut.send(message);

    expect(sendMailSpy).toHaveBeenCalledWith(message);
  });

  it('given only the fallback template, when a template is sent, then the fallback is rendered with the globals and the data', async () => {
    await writeFile(join(directory, 'default.ejs'), '<%= globals.site %> welcomes <%= name %>');
    const sut = await makeSut(true, directory, logger);

    await sut.send(makeWelcomeTemplateFixture());

    expect(sendMailSpy).toHaveBeenCalledWith({
      from: 'from@example.com',
      to: 'to@example.com',
      subject: 'Welcome',
      html: 'Example welcomes Ada',
    });
  });

  it('given the primary and the fallback template, when a template is sent, then the primary is rendered with the reply address', async () => {
    await writeFile(join(directory, 'default.ejs'), 'Fallback');
    await writeFile(join(directory, 'welcome.ejs'), 'Hello <%= name %>');
    const sut = await makeSut(true, directory, logger);

    await sut.send(makeWelcomeTemplateFixture({ replyTo: 'reply@example.com' }));

    expect(sendMailSpy).toHaveBeenCalledWith({
      from: 'from@example.com',
      to: 'to@example.com',
      subject: 'Welcome',
      html: 'Hello Ada',
      replyTo: 'reply@example.com',
    });
  });

  it('given a template that fails to render, when it is sent, then it fails and nothing is sent', async () => {
    await writeFile(join(directory, 'welcome.ejs'), '<% throw new Error("Render failed") %>');
    const sut = await makeSut(true, directory, logger);

    const promise = sut.send(makeWelcomeTemplateFixture());

    await expect(promise).rejects.toThrow();
    expect(sendMailSpy).not.toHaveBeenCalled();
  });

  it.each([
    ['a missing template', 'missing'],
    ['a template linked outside the directory', 'linked'],
    ['a path that leaves the directory', '../outside'],
  ])('given %s, when it is sent, then it fails and is logged before SMTP is opened', async (_name, templatePath) => {
    await symlink(import.meta.filename, join(directory, 'linked.ejs'));
    const sut = await makeSut(true, directory, logger);

    const promise = sut.send(makeWelcomeTemplateFixture({ templatePath: templatePath }));

    await expect(promise).rejects.toThrow();
    expect(createTransportSpy).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledOnce();
  });

  it('given email is disabled, when a template is sent, then nothing is rendered or sent', async () => {
    // NOTE: The template does not exist, so rendering it would reject.
    const sut = await makeSut(false, directory, logger);

    await sut.send(makeWelcomeTemplateFixture());

    expect(createTransportSpy).not.toHaveBeenCalled();
  });
});

async function makeSut(enabled: boolean, templatesPath: string, logger: Logger): Promise<EmailDeliveryControllerImpl> {
  const email = await resolveConfiguration(EmailConfiguration, {
    enabled: enabled,
    templatesPath: templatesPath,
    globals: { site: 'Example' },
    smtp: SMTP,
  });
  const configuration = makeConfigurationControllerFixture({ email: email });

  return new EmailDeliveryControllerImpl(configuration, logger, new EmailTemplateFormatterImpl());
}

function makeWelcomeTemplateFixture(
  input: Partial<EmailTemplate<{ name: string }>> = {},
): EmailTemplate<{ name: string }> {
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
