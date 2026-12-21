import { FastifyMultipartSource } from '@src-internal/multipart/fastify-multipart-source';
import { type MultipartPart, MultipartController } from '@src-internal/multipart/multipart-controller';
import type { FastifyRequest } from 'fastify';
import { inject, injectable } from 'inversify';

import type { ConfigurationController } from '@/configuration';
import type { MultipartBody, MultipartConverter, MultipartFileReaders } from '@/multipart';
import { Symbols } from '@/symbols';

@injectable()
export class MultipartConverterImpl implements MultipartConverter {
  private readonly controller = new MultipartController();

  public constructor(
    @inject(Symbols.DI.Configuration.Controller)
    private readonly configuration: ConfigurationController,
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
