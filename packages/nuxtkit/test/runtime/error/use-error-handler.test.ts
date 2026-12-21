import { CanceledError } from '@buildplease/core';
import { HttpError } from '@buildplease/webkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useErrorHandler } from '@/src/runtime/error/use-error-handler';
import { resetNuxtKit, setNuxtKit } from '#test/mocks/internal-runtime';
import { resetNuxtApp, setNuxtApp } from '#test/mocks/nuxt-app';

const GENERIC_ERROR_KEY = 'nuxtkit.error.generic';
const GENERIC_MESSAGE_FALLBACK = 'Try again later.';

describe('useErrorHandler', () => {
  const sut = useErrorHandler;

  beforeEach(() => {
    resetNuxtApp();
    resetNuxtKit();

    setNuxtApp({
      $i18n: {
        te: () => true,
        t: (key) => key,
      },
    });

    setNuxtKit({
      logger: {
        error: vi.fn(),
      },
      config: {
        errors: {
          genericErrorKey: GENERIC_ERROR_KEY,
          genericMessageFallback: GENERIC_MESSAGE_FALLBACK,
        },
      },
    });
  });

  it('when an HTTP error has a message, then that message is returned', () => {
    const error = new HttpError({
      statusCode: 403,
      code: 'account_blocked',
      message: 'Account is blocked.',
    });

    const message = sut(error);

    expect(message).toBe('Account is blocked.');
  });

  it.each([
    ['an HTTP error without a message', new HttpError({ statusCode: 502 })],
    ['an HTTP error with a blank message', new HttpError({ statusCode: 500, message: '   ' })],
    ['a non-HTTP error', new Error('Technical error')],
  ])('when %s is handled, then the generic error text is returned', (_name, error) => {
    const message = sut(error);

    expect(message).toBe(GENERIC_ERROR_KEY);
  });

  it('given the generic error text is missing, when an error is handled, then the configured fallback is returned', () => {
    resetNuxtApp();

    const message = sut(new Error('Technical error'));

    expect(message).toBe(GENERIC_MESSAGE_FALLBACK);
  });

  it('when a canceled error is handled, then no message is returned', () => {
    const message = sut(new CanceledError());

    expect(message).toBeNull();
  });
});
