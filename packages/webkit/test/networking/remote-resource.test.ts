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

interface EndpointFailures {
  readonly inputError?: unknown;
  readonly outputError?: unknown;
}

class EndpointStub implements RemoteEndpoint<Input, InputDTO, Output, OutputDTO, Client> {
  public constructor(private readonly failures: EndpointFailures = {}) {}

  public async convertInput(input: Input): Promise<InputDTO> {
    if (this.failures.inputError !== undefined) throw this.failures.inputError;
    return { id: input.id };
  }

  public makeRequest(input: InputDTO): HttpRequest<OutputDTO, Client> {
    return defineHttpRequest<Client, OutputDTO>((client) => client(input.id));
  }

  public async convertOutput(response: OutputDTO): Promise<Output> {
    if (this.failures.outputError !== undefined) throw this.failures.outputError;
    return { value: response.value };
  }
}

class TestHttpClient extends HttpClient<Client> {
  protected createClient(_options: HttpRequestOptions): Client {
    return async (id) => ({ value: id });
  }
}

class TestRemoteResource extends RemoteResource<Input, Output, Client> {
  public constructor(endpoint: EndpointStub, httpClient: HttpClient<Client>) {
    super(endpoint, httpClient);
  }
}

const conversionFailureFixture = new Error('conversion failed');

describe('RemoteResource', () => {
  it('when it executes, then it converts the input, sends the request and converts the output', async () => {
    const sut = new TestRemoteResource(new EndpointStub(), new TestHttpClient());

    const promise = sut.execute({ id: 'account' });

    await expect(promise).resolves.toEqual({ value: 'account' });
  });

  it.each<[string, EndpointFailures]>([
    ['input', { inputError: conversionFailureFixture }],
    ['output', { outputError: conversionFailureFixture }],
  ])(
    'given a failing %s conversion, when it executes, then it rejects with a ConversionError caused by the failure',
    async (_name, failures) => {
      const sut = new TestRemoteResource(new EndpointStub(failures), new TestHttpClient());

      const promise = sut.execute({ id: 'account' });

      await expect(promise).rejects.toThrow(ConversionError);
      await expect(promise).rejects.toMatchObject({ cause: conversionFailureFixture });
    },
  );

  it('given an endpoint that fails with a ConversionError, when it executes, then it rejects with that error unchanged', async () => {
    const conversionErrorFixture = new ConversionError({ field: 'id' });
    const sut = new TestRemoteResource(new EndpointStub({ inputError: conversionErrorFixture }), new TestHttpClient());

    const promise = sut.execute({ id: 'account' });

    await expect(promise).rejects.toBe(conversionErrorFixture);
  });
});
