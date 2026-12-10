import { CanceledError, ConversionError, NetworkError, TimeoutError, UnknownError } from '@buildplease/core';
import { AsyncQueue } from '@internal/neutral/networking/async-queue';
import { HttpRequestInterceptorPipeline } from '@internal/neutral/networking/http-request-interceptor-pipeline';
import { HttpError } from '@neutral/networking/http-error';
import type { HttpErrorInterceptor } from '@neutral/networking/http-error-interceptor';
import type { HttpRequest } from '@neutral/networking/http-request';
import type { HttpRequestInterceptor } from '@neutral/networking/http-request-interceptor';
import type { HttpRequestOptions } from '@neutral/networking/http-request-options';

const DEFAULT_REQUEST_OPTIONS: HttpRequestOptions = {
  credentials: 'same-origin',
  headers: {},
};

export interface HttpClientOptions {
  /**
   * Client defaults applied before request-specific and caller options.
   *
   * @default { credentials: 'same-origin', headers: {} }
   */
  readonly requestOptions?: HttpRequestOptions;

  /**
   * Interceptors applied in registration order after all request options are merged.
   * An interceptor may override resolved options.
   *
   * @default []
   */
  readonly requestInterceptors?: readonly HttpRequestInterceptor[];

  /** Optional interceptor applied to errors produced by secured HTTP resources. */
  readonly errorInterceptor?: HttpErrorInterceptor;
}

export abstract class HttpClient<Client = unknown> {
  private readonly requestOptions: HttpRequestOptions;
  private readonly requestInterceptorPipeline: HttpRequestInterceptorPipeline;
  private readonly errorInterceptor?: HttpErrorInterceptor;
  private readonly queue = new AsyncQueue();

  public constructor(options: HttpClientOptions = {}) {
    this.requestOptions = options.requestOptions ?? {};
    this.requestInterceptorPipeline = new HttpRequestInterceptorPipeline(options.requestInterceptors);
    this.errorInterceptor = options.errorInterceptor;
  }

  public execute<Output>(request: HttpRequest<Output, Client>, options?: HttpRequestOptions): Promise<Output> {
    return this.queue.execute(async () => {
      try {
        const requestOptions = await this.makeRequestOptions(request, options);
        const client = this.createClient(requestOptions);
        return await request.execute(client);
      } catch (error) {
        throw this.normalizeError(error);
      }
    });
  }

  public async handleError(error: HttpError): Promise<never> {
    const interceptor = this.errorInterceptor;
    const resolution = interceptor?.resolve(error);
    if (!interceptor || !resolution) throw error;

    const handle = async (): Promise<void> => {
      await interceptor.handle(error);
    };

    if (resolution === 'interrupt') {
      await this.queue.interrupt(handle);
    } else {
      await handle();
    }

    throw new CanceledError({ cause: error });
  }

  protected abstract createClient(options: HttpRequestOptions): Client;

  protected normalizeError(error: unknown): Error {
    if (
      error instanceof HttpError ||
      error instanceof ConversionError ||
      error instanceof NetworkError ||
      error instanceof TimeoutError ||
      error instanceof CanceledError ||
      error instanceof UnknownError
    ) {
      return error;
    }

    return new UnknownError({
      message: error instanceof Error ? error.message : undefined,
      cause: error,
    });
  }

  private async makeRequestOptions(
    request: HttpRequest<unknown, Client>,
    options?: HttpRequestOptions,
  ): Promise<HttpRequestOptions> {
    const resolvedOptions = this.mergeRequestOptions(
      DEFAULT_REQUEST_OPTIONS,
      this.requestOptions,
      request.options,
      options,
    );

    return this.mergeRequestOptions(await this.requestInterceptorPipeline.intercept(resolvedOptions));
  }

  private mergeRequestOptions(...layers: readonly (HttpRequestOptions | undefined)[]): HttpRequestOptions {
    const headers = new Headers();
    let credentials: HttpRequestOptions['credentials'];

    for (const layer of layers) {
      credentials = layer?.credentials ?? credentials;

      for (const [name, value] of Object.entries(layer?.headers ?? {})) {
        headers.set(name, value);
      }
    }

    return {
      credentials: credentials,
      headers: Object.fromEntries(headers),
    };
  }
}
