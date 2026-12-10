import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SSRRequestCookiesInterceptor } from '@/src/runtime/networking/ssr-request-cookies-interceptor';

const { useRequestHeader } = vi.hoisted(() => ({ useRequestHeader: vi.fn() }));
vi.mock('#imports', () => ({ useRequestHeader: useRequestHeader }));

const interceptor = new SSRRequestCookiesInterceptor({
  runWithContext: (callback) => callback(),
});

describe('SSRRequestCookiesInterceptor', () => {
  beforeEach(() => {
    useRequestHeader.mockReset();
    useRequestHeader.mockReturnValue('session=test');
  });

  it.each(['omit', 'same-origin', undefined] as const)(
    'does not forward cookies with %s credentials',
    async (credentials) => {
      const options = { credentials: credentials };

      await expect(interceptor.intercept(options)).resolves.toBe(options);
      expect(useRequestHeader).not.toHaveBeenCalled();
    },
  );

  it('preserves explicit cookies case-insensitively and forwards only when absent', async () => {
    const explicit = { credentials: 'include', headers: { COOKIE: 'explicit' } } as const;

    await expect(interceptor.intercept(explicit)).resolves.toBe(explicit);
    expect(useRequestHeader).not.toHaveBeenCalled();
    await expect(interceptor.intercept({ credentials: 'include' })).resolves.toEqual({
      credentials: 'include',
      headers: { Cookie: 'session=test' },
    });
  });
});
