import type { HttpClient } from '@neutral/networking/http-client';
import { HttpError } from '@neutral/networking/http-error';
import type { HttpRequestOptions } from '@neutral/networking/http-request-options';
import type { RemoteEndpoint } from '@neutral/networking/remote-endpoint';
import { RemoteResource } from '@neutral/networking/remote-resource';
import { injectable } from 'inversify';

@injectable()
export class SecuredRemoteResource<Input, Output, Client = unknown> extends RemoteResource<Input, Output, Client> {
  public constructor(
    endpoint: RemoteEndpoint<Input, unknown, Output, unknown, Client>,
    httpClient: HttpClient<Client>,
  ) {
    super(endpoint, httpClient);
  }

  public override async execute(input: Input, options?: HttpRequestOptions): Promise<Output> {
    try {
      return await super.execute(input, options);
    } catch (error) {
      if (!(error instanceof HttpError)) throw error;
      return this.httpClient.handleError(error);
    }
  }
}
