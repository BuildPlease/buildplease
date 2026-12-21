import { CanceledError, ConversionError, NetworkError, TimeoutError, UnknownError } from '@buildplease/core';
import {
  type HttpRequestInterceptor,
  type HttpRequestOptions,
  AsyncQueueImpl,
  defineHttpRequest,
  HttpClient,
  HttpError,
} from '@neutral/networking';
import { describe, expect, it } from 'vitest';

type Client = (value: string) => Promise<string>;

class TestHttpClient extends HttpClient<Client> {
  public options?: HttpRequestOptions;
  public failure?: unknown;

  protected createClient(options: HttpRequestOptions): Client {
    this.options = options;

    return async (value) => {
      if (this.failure !== undefined) throw this.failure;
      return value;
    };
  }
}

const requestFixture = defineHttpRequest<Client, string>((client) => client('result'));

describe('HttpClient', () => {
  it('when it executes, then the interceptors see the merged client, request and caller options and may override them', async () => {
    const interceptorStub: HttpRequestInterceptor = {
      identity: Symbol('interceptor'),
      intercept: (options) => ({
        ...options,
        headers: {
          ...options.headers,
          interceptor: 'interceptor',
          observed: options.headers?.override ?? 'missing',
          override: 'interceptor',
        },
      }),
    };
    const configuredRequestFixture = defineHttpRequest<Client, string>((client) => client('result'), {
      headers: { request: 'request', override: 'request' },
    });
    const sut = new TestHttpClient({
      requestOptions: { credentials: 'omit', headers: { global: 'global', override: 'global' } },
      requestInterceptors: [interceptorStub],
    });

    await sut.execute(configuredRequestFixture, {
      credentials: 'include',
      headers: { caller: 'caller', override: 'caller' },
    });

    expect(sut.options).toEqual({
      credentials: 'include',
      headers: {
        global: 'global',
        interceptor: 'interceptor',
        request: 'request',
        caller: 'caller',
        observed: 'caller',
        override: 'interceptor',
      },
    });
  });

  it('given two clients sharing a serial queue, when the queue is canceled, then both requests are canceled and the waiting one never starts', async () => {
    const startedGate = Promise.withResolvers<void>();
    const releaseGate = Promise.withResolvers<void>();
    const blockedRequestFixture = defineHttpRequest<Client, string>(async (client) => {
      startedGate.resolve();
      await releaseGate.promise;
      return client('blocked');
    });
    const queue = new AsyncQueueImpl('serial');
    const sut = new TestHttpClient({ asyncQueue: queue });
    const otherClient = new TestHttpClient({ asyncQueue: queue });
    const running = sut.execute(blockedRequestFixture);
    const waiting = otherClient.execute(requestFixture);
    await startedGate.promise;

    sut.asyncQueue.cancelAll();

    await expect(running).rejects.toThrow(CanceledError);
    await expect(waiting).rejects.toThrow(CanceledError);
    expect(otherClient.options).toBeUndefined();
  });

  it.each([
    ['HttpError', new HttpError({ statusCode: 500 })],
    ['ConversionError', new ConversionError({ field: 'id' })],
    ['NetworkError', new NetworkError()],
    ['TimeoutError', new TimeoutError()],
    ['CanceledError', new CanceledError()],
    ['UnknownError', new UnknownError()],
  ])(
    'given a failing client with a %s, when it executes, then it rejects with the same error',
    async (_name, error) => {
      const sut = new TestHttpClient();
      sut.failure = error;

      const promise = sut.execute(requestFixture);

      await expect(promise).rejects.toBe(error);
    },
  );

  it('given a failing client with an unrecognized error, when it executes, then it rejects with an UnknownError caused by it', async () => {
    const failureFixture = new Error('raw transport failure');
    const sut = new TestHttpClient();
    sut.failure = failureFixture;

    const promise = sut.execute(requestFixture);

    await expect(promise).rejects.toThrow(UnknownError);
    await expect(promise).rejects.toMatchObject({ message: failureFixture.message, cause: failureFixture });
  });
});
