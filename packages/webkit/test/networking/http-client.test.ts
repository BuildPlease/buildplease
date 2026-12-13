import { CanceledError, ConversionError, NetworkError, TimeoutError, UnknownError } from '@buildplease/core';
import {
  type HttpClientOptions,
  type HttpRequest,
  type HttpRequestOptions,
  AsyncQueueImpl,
  defineHttpRequest,
  HttpClient,
  HttpError,
} from '@neutral/networking';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';

type Client = (value: string) => Promise<string>;

class TestHttpClient extends HttpClient<Client> {
  public options?: HttpRequestOptions;
  public failure?: unknown;
  public mappedError?: Error;

  public constructor(options: HttpClientOptions = {}) {
    super(options);
  }

  protected createClient(options: HttpRequestOptions): Client {
    this.options = options;

    return async (value) => {
      if (this.failure !== undefined) throw this.failure;
      return value;
    };
  }

  protected override normalizeError(error: unknown): Error {
    if (this.mappedError) return this.mappedError;
    return super.normalizeError(error);
  }
}

const request = defineHttpRequest<Client, string>((client) => client('result'));

describe('HttpClient', () => {
  it('applies client, request and caller options before ordered interceptors', async () => {
    const client = new TestHttpClient({
      requestOptions: {
        credentials: 'omit',
        headers: {
          global: 'global',
          override: 'global',
        },
      },
      requestInterceptors: [
        {
          identity: Symbol.for('test.interceptor'),
          intercept: (options) => ({
            ...options,
            headers: {
              ...options.headers,
              interceptor: 'interceptor',
              observed: options.headers?.override ?? 'missing',
              override: 'interceptor',
            },
          }),
        },
      ],
    });
    const configuredRequest: HttpRequest<string, Client> = {
      ...request,
      options: {
        headers: {
          request: 'request',
          override: 'request',
        },
      },
    };

    await expect(
      client.execute(configuredRequest, {
        credentials: 'include',
        headers: {
          caller: 'caller',
          override: 'caller',
        },
      }),
    ).resolves.toBe('result');

    expect(client.options).toEqual({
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

  it('sends credentials to the same origin only by default', async () => {
    const client = new TestHttpClient();

    await client.execute(request);

    expect(client.options?.credentials).toBe('same-origin');
  });

  it('runs each interceptor on resolved options and allows later interceptors to override them', async () => {
    const client = new TestHttpClient({
      requestOptions: { credentials: 'include' },
      requestInterceptors: [
        {
          identity: Symbol('first'),
          intercept: (options) => ({
            ...options,
            credentials: 'include',
            headers: {
              ...options.headers,
              observed: options.credentials ?? 'missing',
            },
          }),
        },
        {
          identity: Symbol('second'),
          intercept: (options) => ({
            ...options,
            headers: { ...options.headers, next: options.credentials ?? 'missing' },
          }),
        },
      ],
    });

    await client.execute(request, { credentials: 'omit', headers: { Cookie: 'explicit' } });

    expect(client.options).toEqual({
      credentials: 'include',
      headers: { cookie: 'explicit', observed: 'omit', next: 'include' },
    });
  });

  it('passes request-specific credentials to interceptors when the caller does not override them', async () => {
    const client = new TestHttpClient({
      requestOptions: { credentials: 'include' },
      requestInterceptors: [
        {
          identity: Symbol('credentials'),
          intercept: (options) => ({ ...options, headers: { observed: options.credentials ?? 'missing' } }),
        },
      ],
    });

    await client.execute({ ...request, options: { credentials: 'omit' } });

    expect(client.options).toEqual({ credentials: 'omit', headers: { observed: 'omit' } });
  });

  it('accepts only requests defined for its client type', () => {
    const client = new TestHttpClient();
    const otherRequest = defineHttpRequest<(value: number) => Promise<number>, number>((other) => other(1));

    expectTypeOf(client.execute<string>).toBeCallableWith(request);
    // @ts-expect-error A request defined for another client type does not run on this client.
    expectTypeOf(client.execute<number>).toBeCallableWith(otherRequest);
  });

  it('lets a client-typed request stand where the client type is not named', () => {
    expectTypeOf(request).toExtend<HttpRequest<string>>();
  });

  it('merges headers case-insensitively, the later layer winning', async () => {
    const client = new TestHttpClient({
      requestOptions: { headers: { 'Accept-Language': 'en' } },
      requestInterceptors: [
        {
          identity: Symbol.for('test.language'),
          intercept: (options) => ({ ...options, headers: { ...options.headers, 'ACCEPT-LANGUAGE': 'de' } }),
        },
      ],
    });

    await client.execute(request, { headers: { 'accept-language': 'sk' } });

    expect(client.options?.headers).toEqual({ 'accept-language': 'de' });
  });

  it('runs requests in the given queue so clients sharing it are ordered and canceled together', async () => {
    let release = (): void => undefined;
    const blocked = defineHttpRequest<Client, string>(async (client) => {
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      return client('blocked');
    });
    const queue = new AsyncQueueImpl('serial');
    const first = new TestHttpClient({ asyncQueue: queue });
    const second = new TestHttpClient({ asyncQueue: queue });

    const running = first.execute(blocked);
    const waiting = second.execute(request);
    await vi.waitFor(() => expect(first.options).toBeDefined());
    expect(second.options).toBeUndefined();

    first.asyncQueue.cancelAll();

    await expect(running).rejects.toBeInstanceOf(CanceledError);
    await expect(waiting).rejects.toBeInstanceOf(CanceledError);
    expect(second.options).toBeUndefined();
    release();
  });

  it.each([
    new HttpError({ statusCode: 500, code: 'error', message: 'Error' }),
    new ConversionError({ field: 'id' }),
    new NetworkError(),
    new TimeoutError(),
    new CanceledError(),
    new UnknownError(),
  ])('preserves canonical BuildPlease errors by default', async (error) => {
    const client = new TestHttpClient();
    client.failure = error;

    await expect(client.execute(request)).rejects.toBe(error);
  });

  it('converts an unrecognized failure to UnknownError by default', async () => {
    const failure = new Error('raw transport failure');
    const client = new TestHttpClient();
    client.failure = failure;

    const promise = client.execute(request);

    await expect(promise).rejects.toBeInstanceOf(UnknownError);
    await expect(promise).rejects.toMatchObject({
      message: failure.message,
      cause: failure,
    });
  });

  it('converts a failing request interceptor to UnknownError', async () => {
    const failure = new Error('interceptor failure');
    const client = new TestHttpClient({
      requestInterceptors: [
        {
          identity: Symbol.for('test.failing'),
          intercept: () => {
            throw failure;
          },
        },
      ],
    });

    const promise = client.execute(request);

    await expect(promise).rejects.toBeInstanceOf(UnknownError);
    await expect(promise).rejects.toMatchObject({ cause: failure });
  });

  it('allows a transport client to override error handling', async () => {
    const failure = new Error('transport offline');
    const mappedError = new NetworkError({ cause: failure });
    const client = new TestHttpClient();
    client.failure = failure;
    client.mappedError = mappedError;

    await expect(client.execute(request)).rejects.toBe(mappedError);
  });
});
