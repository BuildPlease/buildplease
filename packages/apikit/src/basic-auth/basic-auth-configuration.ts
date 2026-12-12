import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';
import type { FastifyBasicAuthOptions } from '@fastify/basic-auth';

export type BasicAuthAuthenticate = FastifyBasicAuthOptions['authenticate'];

export const BasicAuthConfiguration = defineConfiguration('apikit.basicAuth', {
  enabled: field.boolean().default(false),
  authenticate: field.custom<BasicAuthAuthenticate>().default(false),
  proxyMode: field.boolean().default(false),
  header: field.nonBlankString().optional(),
  strictCredentials: field.boolean().optional(),

  username: field.nonBlankString().optional(),
  password: field.nonBlankString().optional(),
});

export type BasicAuthConfig = InferConfiguration<typeof BasicAuthConfiguration>;
