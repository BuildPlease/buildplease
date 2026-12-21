import { TelegramNotificationChannelController } from '@src-internal/notification/channels/telegram-notification-channel-controller';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NotificationChannel } from '@/notification';

const TOKEN = 'sensitive-token';
const CHAT_ID = '-100123456';

describe('TelegramNotificationChannelController', () => {
  let sut: TelegramNotificationChannelController;

  beforeEach(() => {
    sut = new TelegramNotificationChannelController({ token: TOKEN, chatId: CHAT_ID });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('when a message with a title is sent, then it goes to the Telegram Bot API with a timeout', async () => {
    const fetchSpy = vi.fn(async () => new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchSpy);
    const payload = { title: 'New submission', message: 'A company submission is waiting for review.' };

    await sut.send({ type: NotificationChannel.Telegram, payload: payload });

    expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: 'New submission\n\nA company submission is waiting for review.',
      }),
      signal: expect.any(AbortSignal),
    });
  });

  it('given a request for another channel, when it is sent, then it fails', async () => {
    const promise = sut.send({ type: 'unsupported' } as never);

    await expect(promise).rejects.toThrow();
  });

  it('given a network error that names the token, when a message is sent, then it fails without the token', async () => {
    const fetchStub = vi.fn(async () => {
      throw new Error(`Request to https://api.telegram.org/bot${TOKEN}/sendMessage failed.`);
    });
    vi.stubGlobal('fetch', fetchStub);

    const promise = sut.send({ type: NotificationChannel.Telegram, payload: { message: 'Message' } });

    await expect(promise).rejects.toThrow();
    await expect(promise).rejects.toMatchObject({ message: expect.not.stringContaining(TOKEN) });
  });

  it('given a failure status, when a message is sent, then it fails without the token or the message', async () => {
    const fetchStub = vi.fn(async () => new Response(null, { status: 500 }));
    vi.stubGlobal('fetch', fetchStub);
    const message = 'sensitive-message';

    const promise = sut.send({ type: NotificationChannel.Telegram, payload: { message: message } });

    await expect(promise).rejects.toThrow();
    await expect(promise).rejects.toMatchObject({ message: expect.not.stringContaining(TOKEN) });
    await expect(promise).rejects.toMatchObject({ message: expect.not.stringContaining(message) });
  });
});
