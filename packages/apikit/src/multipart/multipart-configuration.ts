import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';
import type {
  FastifyMultipartAttachFieldsToBodyOptions,
  FastifyMultipartBaseOptions,
  FastifyMultipartOptions,
} from '@fastify/multipart';

export type MultipartOptions =
  FastifyMultipartBaseOptions | FastifyMultipartOptions | FastifyMultipartAttachFieldsToBodyOptions;

const DEFAULT_FILE_SIZE_LIMIT_BYTES = 20 * 1024 * 1024;

export const MultipartConfiguration = defineConfiguration('apikit.multipart', {
  enabled: field.boolean().default(false),
  options: field.custom<MultipartOptions>().default({ limits: { fileSize: DEFAULT_FILE_SIZE_LIMIT_BYTES } }),
});

export type MultipartConfig = InferConfiguration<typeof MultipartConfiguration>;
