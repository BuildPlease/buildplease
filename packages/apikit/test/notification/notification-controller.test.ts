import { LoggerImpl } from '@buildplease/core/node';
import { NotificationControllerImpl } from '@src-internal/notification/notification-controller';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  type NotificationChannelController,
  type NotificationChannelRequest,
  type NotificationConfig,
  NotificationChannel,
} from '@/notification';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const DISABLED_NOTIFICATION: NotificationConfig = { enabled: false };

describe('NotificationController', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('delivers through a channel registered by the application', async () => {
    const send = vi.fn(async (): Promise<void> => {});
    const controller = makeController([{ channel: 'chat', send: send }]);
    const request = { type: 'chat', payload: { message: 'Message' } };

    await expect(controller.send({ channels: [request] })).resolves.toEqual({
      deliveries: [{ channel: 'chat', status: 'sent' }],
    });
    expect(send).toHaveBeenCalledWith(request);
  });

  it('builds the Telegram channel from the configuration', async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const controller = makeController([], {
      enabled: true,
      channels: { telegram: { token: 'token', chatId: 'chat' } },
    });

    await expect(
      controller.send({ channels: [{ type: NotificationChannel.Telegram, payload: { message: 'Message' } }] }),
    ).resolves.toEqual({ deliveries: [{ channel: NotificationChannel.Telegram, status: 'sent' }] });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('delivers every requested channel and returns per-delivery results', async () => {
    const send = vi.fn(async (): Promise<void> => {});
    const controller = makeController([{ channel: NotificationChannel.Telegram, send: send }]);

    const result = await controller.send({
      channels: [
        { type: NotificationChannel.Telegram, payload: { message: 'First' } },
        { type: NotificationChannel.Telegram, payload: { title: 'Second title', message: 'Second' } },
      ],
    });

    expect(send).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      deliveries: [
        { channel: NotificationChannel.Telegram, status: 'sent' },
        { channel: NotificationChannel.Telegram, status: 'sent' },
      ],
    });
  });

  it('returns failures by default without rejecting', async () => {
    const channel = makeSequencedChannel([new Error('first failed'), undefined]);
    const controller = makeController([channel]);

    const result = await controller.send({
      channels: [
        { type: NotificationChannel.Telegram, payload: { message: 'First' } },
        { type: NotificationChannel.Telegram, payload: { message: 'Second' } },
      ],
    });

    expect(result).toEqual({
      deliveries: [
        { channel: NotificationChannel.Telegram, status: 'failed' },
        { channel: NotificationChannel.Telegram, status: 'sent' },
      ],
    });
  });

  it('rejects the first delivery failure when throwOnFailure is enabled', async () => {
    const error = new Error('delivery failed');
    const send = vi.fn(makeSequencedSend([error, undefined]));
    const controller = makeController([{ channel: NotificationChannel.Telegram, send: send }]);

    await expect(
      controller.send(
        {
          channels: [
            { type: NotificationChannel.Telegram, payload: { message: 'First' } },
            { type: NotificationChannel.Telegram, payload: { message: 'Second' } },
          ],
        },
        { throwOnFailure: true },
      ),
    ).rejects.toBe(error);

    expect(send).toHaveBeenCalledTimes(1);
  });

  it('treats an unavailable requested channel as a failed result by default', async () => {
    const controller = makeController([]);

    await expect(
      controller.send({
        channels: [{ type: NotificationChannel.Telegram, payload: { message: 'Message' } }],
      }),
    ).resolves.toEqual({
      deliveries: [{ channel: NotificationChannel.Telegram, status: 'failed' }],
    });
  });

  it('rejects an unavailable requested channel when throwOnFailure is enabled', async () => {
    const controller = makeController([]);

    await expect(
      controller.send(
        {
          channels: [{ type: NotificationChannel.Telegram, payload: { message: 'Message' } }],
        },
        { throwOnFailure: true },
      ),
    ).rejects.toThrow('[Notification] Channel "telegram" is unavailable.');
  });
});

function makeController(
  channels: readonly NotificationChannelController[],
  notification: NotificationConfig = DISABLED_NOTIFICATION,
): NotificationControllerImpl {
  const configuration = makeConfigurationControllerFixture({ notification: notification });

  return new NotificationControllerImpl(configuration, channels, new LoggerImpl({ enabled: false }));
}

function makeSequencedChannel(outcomes: readonly (Error | undefined)[]): NotificationChannelController {
  return {
    channel: NotificationChannel.Telegram,
    send: makeSequencedSend(outcomes),
  };
}

function makeSequencedSend(
  outcomes: readonly (Error | undefined)[],
): (request: NotificationChannelRequest) => Promise<void> {
  let index = 0;

  return async (_request: NotificationChannelRequest): Promise<void> => {
    const outcome = outcomes[index];
    index += 1;
    if (outcome) throw outcome;
  };
}
