import type { HttpRequestOptions } from '@neutral/networking/http-request-options';

export interface HttpRequest<Output, Client = unknown> {
  /**
   * Executes the request using the client created by the configured HTTP client.
   */
  execute(client: Client): Promise<Output>;

  /**
   * Options applied specifically to this request.
   *
   * @default undefined
   */
  readonly options?: HttpRequestOptions;
}

/**
 * @description Creates an HTTP request that runs on the client type it is defined for.
 * @param execute - Executes the request with the client.
 * @param options - Options applied specifically to this request.
 * @returns HTTP request.
 */
export function defineHttpRequest<Client, Output>(
  execute: (client: Client) => Promise<Output>,
  options?: HttpRequestOptions,
): HttpRequest<Output, Client> {
  return {
    execute: execute,
    options: options,
  };
}
