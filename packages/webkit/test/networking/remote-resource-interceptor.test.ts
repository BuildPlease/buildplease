import { CanceledError } from '@buildplease/core';
import {
  type HttpErrorInterceptor,
  type HttpRequest,
  type RemoteEndpoint,
  HttpClient,
  HttpError,
  PublicRemoteResource,
  SecuredRemoteResource,
} from '@neutral/networking';
import { describe, expect, it, vi } from 'vitest';

type Operation = () => Promise<string>;

class EndpointStub implements RemoteEndpoint<Operation, Operation, string, string> {
  public async convertInput(operation: Operation): Promise<Operation> {
    return operation;
  }

  public makeRequest(operation: Operation): HttpRequest<string> {
    return { execute: operation };
  }

  public async convertOutput(output: string): Promise<string> {
    return output;
  }
}

class TestHttpClient extends HttpClient {
  protected createClient(): undefined {
    return undefined;
  }
}

describe('PublicRemoteResource', () => {
  it('given an interrupting error interceptor, when a request fails, then the error passes through unhandled', async () => {
    const errorFixture = new HttpError({ statusCode: 401 });
    const handleSpy = vi.fn();
    const errorInterceptorStub: HttpErrorInterceptor = { resolve: () => 'interrupt', handle: handleSpy };
    const sut = new PublicRemoteResource(
      new EndpointStub(),
      new TestHttpClient({ errorInterceptor: errorInterceptorStub }),
    );

    const promise = sut.execute(() => Promise.reject(errorFixture));

    await expect(promise).rejects.toBe(errorFixture);
    expect(handleSpy).not.toHaveBeenCalled();
  });
});

describe('SecuredRemoteResource', () => {
  it('given an error interceptor that does not resolve the error, when a request fails, then the error passes through unhandled', async () => {
    const errorFixture = new HttpError({ statusCode: 401 });
    const handleSpy = vi.fn();
    const errorInterceptorStub: HttpErrorInterceptor = { resolve: () => undefined, handle: handleSpy };
    const sut = new SecuredRemoteResource(
      new EndpointStub(),
      new TestHttpClient({ errorInterceptor: errorInterceptorStub }),
    );

    const promise = sut.execute(() => Promise.reject(errorFixture));

    await expect(promise).rejects.toBe(errorFixture);
    expect(handleSpy).not.toHaveBeenCalled();
  });

  it('given a handling error interceptor, when a request fails, then the error is handled without canceling other requests', async () => {
    const errorFixture = new HttpError({ statusCode: 403 });
    const publicGate = Promise.withResolvers<string>();
    // NOTE: The handler releases the public request, so that request is still running while the error is handled.
    const handleSpy = vi.fn(() => publicGate.resolve('public'));
    const errorInterceptorStub: HttpErrorInterceptor = { resolve: () => 'handle', handle: handleSpy };
    const httpClient = new TestHttpClient({ errorInterceptor: errorInterceptorStub });
    const publicRequest = new PublicRemoteResource(new EndpointStub(), httpClient).execute(() => publicGate.promise);
    const sut = new SecuredRemoteResource(new EndpointStub(), httpClient);

    const promise = sut.execute(() => Promise.reject(errorFixture));

    await expect(promise).rejects.toMatchObject({ cause: errorFixture });
    await expect(publicRequest).resolves.toBe('public');
    expect(handleSpy).toHaveBeenCalledOnce();
  });

  it('given an interrupting error interceptor, when two requests fail together, then both errors are resolved and handled once', async () => {
    const resolveSpy = vi.fn<HttpErrorInterceptor['resolve']>(() => 'interrupt');
    const handleSpy = vi.fn();
    const errorInterceptorStub: HttpErrorInterceptor = { resolve: resolveSpy, handle: handleSpy };
    const sut = new SecuredRemoteResource(
      new EndpointStub(),
      new TestHttpClient({ errorInterceptor: errorInterceptorStub }),
    );

    const results = await Promise.allSettled([
      sut.execute(() => Promise.reject(new HttpError({ statusCode: 401 }))),
      sut.execute(() => Promise.reject(new HttpError({ statusCode: 401 }))),
    ]);

    expect(resolveSpy).toHaveBeenCalledTimes(2);
    expect(handleSpy).toHaveBeenCalledOnce();
    expect(results).toEqual([
      { status: 'rejected', reason: expect.any(CanceledError) },
      { status: 'rejected', reason: expect.any(CanceledError) },
    ]);
  });
});
