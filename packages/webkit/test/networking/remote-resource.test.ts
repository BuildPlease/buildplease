import { ConversionError } from '@buildplease/core';
import {
  type HttpRequest,
  type HttpRequestOptions,
  type RemoteEndpoint,
  defineHttpRequest,
  HttpClient,
  RemoteResource,
} from '@neutral/networking';
import { describe, expect, it } from 'vitest';

interface Input {
  readonly id: string;
}

interface InputDTO {
  readonly id: string;
}

interface OutputDTO {
  readonly value: string;
}

interface Output {
  readonly value: string;
}

type Client = (id: string) => Promise<OutputDTO>;

class TestEndpoint implements RemoteEndpoint<Input, InputDTO, Output, OutputDTO, Client> {
  public inputError?: unknown;
  public outputError?: unknown;

  public async convertInput(input: Input): Promise<InputDTO> {
    if (this.inputError !== undefined) throw this.inputError;
    return { id: input.id };
  }

  public makeRequest(input: InputDTO): HttpRequest<OutputDTO, Client> {
    return defineHttpRequest<Client, OutputDTO>((client) => client(input.id));
  }

  public async convertOutput(response: OutputDTO): Promise<Output> {
    if (this.outputError !== undefined) throw this.outputError;
    return { value: response.value };
  }
}

class TestHttpClient extends HttpClient<Client> {
  protected createClient(_options: HttpRequestOptions): Client {
    return async (id) => ({ value: id });
  }
}

class TestRemoteResource extends RemoteResource<Input, Output, Client> {
  public constructor(endpoint: TestEndpoint, httpClient: HttpClient<Client>) {
    super(endpoint, httpClient);
  }
}

describe('RemoteResource', () => {
  it('executes endpoint conversion and HTTP request orchestration', async () => {
    const resource = new TestRemoteResource(new TestEndpoint(), new TestHttpClient());

    await expect(resource.execute({ id: 'account' })).resolves.toEqual({ value: 'account' });
  });

  it('converts input conversion failures to ConversionError', async () => {
    const failure = new Error('bad input');
    const endpoint = new TestEndpoint();
    endpoint.inputError = failure;
    const resource = new TestRemoteResource(endpoint, new TestHttpClient());

    const promise = resource.execute({ id: 'account' });

    await expect(promise).rejects.toBeInstanceOf(ConversionError);
    await expect(promise).rejects.toMatchObject({ cause: failure });
  });

  it('keeps a ConversionError of the endpoint unchanged', async () => {
    const failure = new ConversionError({ field: 'id' });
    const endpoint = new TestEndpoint();
    endpoint.inputError = failure;
    const resource = new TestRemoteResource(endpoint, new TestHttpClient());

    await expect(resource.execute({ id: 'account' })).rejects.toBe(failure);
  });

  it('converts output conversion failures to ConversionError', async () => {
    const failure = new Error('bad output');
    const endpoint = new TestEndpoint();
    endpoint.outputError = failure;
    const resource = new TestRemoteResource(endpoint, new TestHttpClient());

    const promise = resource.execute({ id: 'account' });

    await expect(promise).rejects.toBeInstanceOf(ConversionError);
    await expect(promise).rejects.toMatchObject({ cause: failure });
  });
});
