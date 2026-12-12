import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';
import type { FastifyStaticOptions } from '@fastify/static';

export type StaticFilesDotfilesMode = NonNullable<FastifyStaticOptions['dotfiles']>;

const DEFAULT_ROUTE_PREFIX = '/';
const DEFAULT_MAX_AGE_SECONDS = 3600;

export const StaticFilesConfiguration = defineConfiguration('apikit.staticFiles', {
  enabled: field.boolean().default(false),
  publicDirectory: field.nonBlankString().optional(),

  routePrefix: field.nonBlankString().default(DEFAULT_ROUTE_PREFIX),
  maxAge: field.number().default(DEFAULT_MAX_AGE_SECONDS),
  dotfiles: field.custom<StaticFilesDotfilesMode>().default('ignore'),
  etag: field.boolean().default(true),
  immutable: field.boolean().default(true),
  decorateReply: field.boolean().default(true),
  preCompressed: field.boolean().default(false),
});

export type StaticFilesConfig = InferConfiguration<typeof StaticFilesConfiguration>;
