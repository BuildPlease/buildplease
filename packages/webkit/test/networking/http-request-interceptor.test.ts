import type { Identity } from '@buildplease/core';
import { HttpRequestInterceptorPipeline } from '@internal/neutral/networking/http-request-interceptor-pipeline';
import type { HttpRequestInterceptor, HttpRequestOptions } from '@neutral/networking';
import { describe, expect, it } from 'vitest';

class TestInterceptor implements HttpRequestInterceptor {
  public constructor(
    public readonly identity: Identity,
    private readonly header: string,
  ) {}

  public intercept(options: HttpRequestOptions): HttpRequestOptions {
    return {
      ...options,
      headers: {
        ...options.headers,
        [this.header]: this.header,
      },
    };
  }
}

describe('HttpRequestInterceptorPipeline', () => {
  it('applies interceptors in registration order', async () => {
    const pipeline = new HttpRequestInterceptorPipeline([
      new TestInterceptor(Symbol.for('test.first'), 'first'),
      new TestInterceptor(Symbol.for('test.second'), 'second'),
    ]);

    await expect(pipeline.intercept({ credentials: 'include', headers: {} })).resolves.toEqual({
      credentials: 'include',
      headers: {
        first: 'first',
        second: 'second',
      },
    });
  });

  it('ignores duplicate identities', async () => {
    const identity = Symbol.for('test.duplicate');
    const pipeline = new HttpRequestInterceptorPipeline([
      new TestInterceptor(identity, 'first'),
      new TestInterceptor(identity, 'duplicate'),
    ]);

    const result = await pipeline.intercept({ credentials: 'include', headers: {} });

    expect(result.headers).toEqual({ first: 'first' });
  });
});
