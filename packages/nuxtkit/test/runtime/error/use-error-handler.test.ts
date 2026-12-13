import { CanceledError } from '@buildplease/core';
import { HttpError } from '@buildplease/webkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useErrorHandler } from '@/src/runtime/error/use-error-handler';
import { resetNuxtKit, setNuxtKit } from '#test/mocks/internal-runtime';
import { resetNuxtApp, setNuxtApp } from '#test/mocks/nuxt-app';

const GENERIC_ERROR_KEY = 'nuxtkit.error.generic';
const GENERIC_ERROR_MESSAGE = 'Something went wrong.';

describe('useErrorHandler', () => {
  beforeEach(() => {
    resetNuxtApp();
    resetNuxtKit();

    setNuxtApp({
      $i18n: {
        te: () => true,
        t: (key) => (key === GENERIC_ERROR_KEY ? GENERIC_ERROR_MESSAGE : key),
      },
    });

    setNuxtKit({
      logger: {
        error: vi.fn(),
      },
      config: {
        errors: {
          genericErrorKey: GENERIC_ERROR_KEY,
          genericMessageFallback: 'Try again later.',
        },
      },
    });
  });

  it('returns a remote HTTP message when one is available', () => {
    const error = new HttpError({
      statusCode: 403,
      code: 'account_blocked',
      message: 'Account is blocked.',
    });

    expect(useErrorHandler(error)).toBe('Account is blocked.');
  });

  it('uses the generic error text for an HTTP error without a message', () => {
    expect(useErrorHandler(new HttpError({ statusCode: 502 }))).toBe(GENERIC_ERROR_MESSAGE);
  });

  it('uses the generic error text for an HTTP error with a blank message', () => {
    expect(useErrorHandler(new HttpError({ statusCode: 500, message: '   ' }))).toBe(GENERIC_ERROR_MESSAGE);
  });

  it('uses the generic error text for non-HTTP errors', () => {
    expect(useErrorHandler(new Error('Technical error'))).toBe(GENERIC_ERROR_MESSAGE);
  });

  it('uses the configured fallback when the generic translation is missing', () => {
    resetNuxtApp();

    expect(useErrorHandler(new Error('Technical error'))).toBe('Try again later.');
  });

  it('suppresses canceled errors', () => {
    expect(useErrorHandler(new CanceledError())).toBeNull();
  });
});
