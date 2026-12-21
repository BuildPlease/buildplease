import { describe, expect, it, vi } from 'vitest';

import { SSRRequestCookiesInterceptor } from '@/src/runtime/networking/ssr-request-cookies-interceptor';

const { useRequestHeaderStub } = vi.hoisted(() => ({ useRequestHeaderStub: vi.fn(() => 'session=test') }));
vi.mock('#imports', () => ({ useRequestHeader: useRequestHeaderStub }));

describe('SSRRequestCookiesInterceptor', () => {
  const sut = new SSRRequestCookiesInterceptor({ runWithContext: (callback) => callback() });

  it.each(['omit', 'same-origin', undefined] as const)(
    'given %s credentials, when a request is intercepted, then no cookie is forwarded',
    async (credentials) => {
      const options = { credentials: credentials };

      const result = await sut.intercept(options);

      expect(result).toBe(options);
    },
  );

  it('given a cookie header in any case, when a request is intercepted, then the header is kept', async () => {
    const options = { credentials: 'include', headers: { COOKIE: 'explicit' } } as const;

    const result = await sut.intercept(options);

    expect(result).toBe(options);
  });

  it('given include credentials without a cookie, when a request is intercepted, then the incoming cookie is forwarded', async () => {
    const options = { credentials: 'include' } as const;

    const result = await sut.intercept(options);

    expect(result).toEqual({ credentials: 'include', headers: { Cookie: 'session=test' } });
  });
});
