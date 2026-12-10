import { LoggerImpl } from '@buildplease/core/node';
import { EmailDeliveryControllerImpl } from '@src-internal/email/email-delivery-controller';
import nodemailer from 'nodemailer';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const SMTP = { host: 'smtp.example.com', port: 587, secure: false, user: 'user', password: 'password' };

describe('EmailDeliveryController', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends the rendered HTML over SMTP', async () => {
    const sendMail = vi.fn(async () => ({}));
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({ sendMail: sendMail } as never);

    const controller = makeController(true);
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

  it('sends nothing while email is disabled', async () => {
    const createTransport = vi.spyOn(nodemailer, 'createTransport');

    await makeController(false).send({ to: 'to@example.com', from: 'from@example.com', subject: 'S', html: '' });

    expect(createTransport).not.toHaveBeenCalled();
  });
});

function makeController(enabled: boolean): EmailDeliveryControllerImpl {
  const configuration = makeConfigurationControllerFixture({ email: { enabled: enabled, smtp: SMTP } });

  return new EmailDeliveryControllerImpl(configuration, new LoggerImpl({ enabled: false }));
}
