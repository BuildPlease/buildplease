import type { HttpRequest } from '@neutral/networking/http-request';

/**
 * Defines conversion and request creation for a remote operation.
 */
export interface RemoteEndpoint<Input, InputDTO, Output, OutputDTO, Client = unknown> {
  /** Converts operation input to the request DTO. */
  convertInput(input: Input): Promise<InputDTO>;

  /** Creates the HTTP request for the converted input. */
  makeRequest(input: InputDTO): HttpRequest<OutputDTO, Client>;

  /** Converts the response DTO to the operation output. */
  convertOutput(response: OutputDTO): Promise<Output>;
}
