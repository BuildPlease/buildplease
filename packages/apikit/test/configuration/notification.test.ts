import { resolveConfiguration } from '@buildplease/core/node';
import { describe, expect, it } from 'vitest';

import { NotificationConfiguration } from '@/notification';

describe('NotificationConfiguration', () => {
  const sut = NotificationConfiguration;

  it('given a Telegram channel with padded values, when it is resolved, then the values are trimmed', async () => {
    const input = { enabled: true, channels: { telegram: { token: ' token ', chatId: ' -100123456 ' } } } as const;

    const config = await resolveConfiguration(sut, input);

    expect(config).toEqual({
      enabled: true,
      channels: {
        telegram: {
          token: 'token',
          chatId: '-100123456',
        },
      },
    });
  });

  it.each<[string, unknown]>([
    [
      'channels while notifications are disabled',
      { enabled: false, channels: { telegram: { token: 'token', chatId: 'chat' } } },
    ],
    ['no channel while notifications are enabled', { enabled: true, channels: {} }],
    ['an unsupported channel', { enabled: true, channels: { unsupported: {} } }],
  ])('given %s, when it is resolved, then it fails', async (_name, input) => {
    const promise = resolveConfiguration(sut, input as never);

    await expect(promise).rejects.toThrow();
  });
});
