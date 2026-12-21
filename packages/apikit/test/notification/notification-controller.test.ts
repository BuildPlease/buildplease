import { LoggerImpl } from '@buildplease/core/node';
import { NotificationControllerImpl } from '@src-internal/notification/notification-controller';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type NotificationChannelController, type NotificationConfig, NotificationChannel } from '@/notification';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const DISABLED_NOTIFICATION: NotificationConfig = { enabled: false };
const TELEGRAM_REQUEST = { type: NotificationChannel.Telegram, payload: { message: 'Message' } };

describe('NotificationController', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('given a channel registered by the application, when a notification is sent, then it is delivered through it', async () => {
    const sendSpy = vi.fn<NotificationChannelController['send']>(async () => {});
    const sut = makeSut([{ channel: 'chat', send: sendSpy }]);
    const request = { type: 'chat', payload: { message: 'Message' } };

    const result = await sut.send({ channels: [request] });

    expect(result).toEqual({ deliveries: [{ channel: 'chat', status: 'sent' }] });
    expect(sendSpy).toHaveBeenCalledWith(request);
  });

  it('given a Telegram configuration, when a Telegram notification is sent, then it is delivered', async () => {
    const fetchSpy = vi.fn(async () => new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchSpy);
    const sut = makeSut([], { enabled: true, channels: { telegram: { token: 'token', chatId: 'chat' } } });

    const result = await sut.send({ channels: [TELEGRAM_REQUEST] });

    expect(result).toEqual({ deliveries: [{ channel: NotificationChannel.Telegram, status: 'sent' }] });
    expect(fetchSpy).toHaveBeenCalledOnce();
  });

  it('given a failing first delivery, when two notifications are sent, then each delivery has its own result', async () => {
    const sendStub = vi
      .fn<NotificationChannelController['send']>()
      .mockRejectedValueOnce(new Error('first failed'))
      .mockResolvedValue(undefined);
    const sut = makeSut([{ channel: NotificationChannel.Telegram, send: sendStub }]);

    const result = await sut.send({ channels: [TELEGRAM_REQUEST, TELEGRAM_REQUEST] });

    expect(result).toEqual({
      deliveries: [
        { channel: NotificationChannel.Telegram, status: 'failed' },
        { channel: NotificationChannel.Telegram, status: 'sent' },
      ],
    });
  });

  it('given throwOnFailure and a failing first delivery, when two notifications are sent, then it rejects with that error and stops', async () => {
    const error = new Error('delivery failed');
    const sendSpy = vi
      .fn<NotificationChannelController['send']>()
      .mockRejectedValueOnce(error)
      .mockResolvedValue(undefined);
    const sut = makeSut([{ channel: NotificationChannel.Telegram, send: sendSpy }]);

    const promise = sut.send({ channels: [TELEGRAM_REQUEST, TELEGRAM_REQUEST] }, { throwOnFailure: true });

    await expect(promise).rejects.toBe(error);
    expect(sendSpy).toHaveBeenCalledOnce();
  });

  it('given an unavailable channel, when a notification is sent to it, then its delivery fails without rejecting', async () => {
    const sut = makeSut([]);

    const result = await sut.send({ channels: [TELEGRAM_REQUEST] });

    expect(result).toEqual({ deliveries: [{ channel: NotificationChannel.Telegram, status: 'failed' }] });
  });
});

function makeSut(
  channels: readonly NotificationChannelController[],
  notification: NotificationConfig = DISABLED_NOTIFICATION,
): NotificationControllerImpl {
  const configuration = makeConfigurationControllerFixture({ notification: notification });

  return new NotificationControllerImpl(configuration, channels, new LoggerImpl({ enabled: false }));
}
