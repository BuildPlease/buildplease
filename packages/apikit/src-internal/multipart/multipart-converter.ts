import { FastifyMultipartSource } from '@src-internal/multipart/fastify-multipart-source';
import type { FastifyRequest } from 'fastify';
import { inject, injectable } from 'inversify';

import type { ConfigurationController } from '@/configuration';
import type {
  MultipartBody,
  MultipartController,
  MultipartConverter,
  MultipartFileReaders,
  MultipartPart,
} from '@/multipart';
import { Symbols } from '@/symbols';

@injectable()
export class MultipartConverterImpl implements MultipartConverter {
  public constructor(
    @inject(Symbols.DI.Configuration.Controller)
    private readonly configuration: ConfigurationController,
    @inject(Symbols.DI.Multipart.Controller)
    private readonly controller: MultipartController,
  ) {}

  public convert<TFiles extends object>(
    request: FastifyRequest,
    readers: MultipartFileReaders<TFiles>,
  ): Promise<MultipartBody<TFiles>> {
    return this.controller.read(this.makeParts(request), readers);
  }

  // MARK: - Private

  private makeParts(request: FastifyRequest): AsyncIterable<MultipartPart> {
    const options = this.configuration.multipart.options;

    if ('attachFieldsToBody' in options && options.attachFieldsToBody === true) {
      return FastifyMultipartSource.body(request);
    }

    return FastifyMultipartSource.stream(request);
  }
}
