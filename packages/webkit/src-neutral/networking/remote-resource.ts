import { type AsyncOperation, ConversionError } from '@buildplease/core';
import type { HttpClient } from '@neutral/networking/http-client';
import type { HttpRequestOptions } from '@neutral/networking/http-request-options';
import type { RemoteEndpoint } from '@neutral/networking/remote-endpoint';
import { injectable, unmanaged } from 'inversify';

@injectable()
export abstract class RemoteResource<Input, Output, Client = unknown> implements AsyncOperation<
  Input,
  Output,
  HttpRequestOptions
> {
  protected constructor(
    @unmanaged()
    protected readonly endpoint: RemoteEndpoint<Input, unknown, Output, unknown, Client>,
    @unmanaged()
    protected readonly httpClient: HttpClient<Client>,
  ) {}

  public async execute(input: Input, options?: HttpRequestOptions): Promise<Output> {
    const requestInput = await this.convertOrThrow(() => this.endpoint.convertInput(input));

    const request = this.endpoint.makeRequest(requestInput);
    const response = await this.httpClient.execute(request, options);

    const requestOutput = await this.convertOrThrow(() => this.endpoint.convertOutput(response));

    return requestOutput;
  }

  private async convertOrThrow<T>(convert: () => Promise<T>): Promise<T> {
    try {
      return await convert();
    } catch (error) {
      if (error instanceof ConversionError) throw error;

      throw new ConversionError({ cause: error });
    }
  }
}
