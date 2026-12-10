import type { HttpClient } from '@neutral/networking/http-client';
import type { RemoteEndpoint } from '@neutral/networking/remote-endpoint';
import { RemoteResource } from '@neutral/networking/remote-resource';
import { injectable } from 'inversify';

@injectable()
export class PublicRemoteResource<Input, Output, Client = unknown> extends RemoteResource<Input, Output, Client> {
  public constructor(
    endpoint: RemoteEndpoint<Input, unknown, Output, unknown, Client>,
    httpClient: HttpClient<Client>,
  ) {
    super(endpoint, httpClient);
  }
}
