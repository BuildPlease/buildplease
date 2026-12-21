import type { Identity } from '@buildplease/core';
import { HttpRequestInterceptorPipeline } from '@internal/neutral/networking/http-request-interceptor-pipeline';
import type { HttpRequestInterceptor, HttpRequestOptions } from '@neutral/networking';
import { describe, expect, it } from 'vitest';

class TraceInterceptorStub implements HttpRequestInterceptor {
  public constructor(
    public readonly identity: Identity,
    private readonly name: string,
  ) {}

  public intercept(options: HttpRequestOptions): HttpRequestOptions {
    return { ...options, headers: { trace: `${options.headers?.trace ?? ''} > ${this.name}` } };
  }
}

describe('HttpRequestInterceptorPipeline', () => {
  it('given two interceptors, when it intercepts, then each receives what the previous one returned', async () => {
    const sut = new HttpRequestInterceptorPipeline([
      new TraceInterceptorStub(Symbol('first'), 'first'),
      new TraceInterceptorStub(Symbol('second'), 'second'),
    ]);

    const result = await sut.intercept({ headers: { trace: 'request' } });

    expect(result.headers).toEqual({ trace: 'request > first > second' });
  });

  it('given two interceptors with one identity, when it intercepts, then only the first runs', async () => {
    const identity = Symbol('duplicate');
    const sut = new HttpRequestInterceptorPipeline([
      new TraceInterceptorStub(identity, 'first'),
      new TraceInterceptorStub(identity, 'duplicate'),
    ]);

    const result = await sut.intercept({ headers: { trace: 'request' } });

    expect(result.headers).toEqual({ trace: 'request > first' });
  });
});
