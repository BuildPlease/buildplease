import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';

export type TrustProxy = boolean | string | string[] | ((address: string, hop: number) => boolean);

export const ServerConfiguration = defineConfiguration('apikit.server', {
  identifier: field.nonBlankString(),
  debug: field.boolean().default(false),
  host: field.nonBlankString(),
  port: field.number(),
  trustProxy: field.custom<TrustProxy>().default(false),
});

export type ServerConfig = InferConfiguration<typeof ServerConfiguration>;
