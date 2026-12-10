import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';
import type { FastifyBasicAuthOptions } from '@fastify/basic-auth';

export type BasicAuthAuthenticate = FastifyBasicAuthOptions['authenticate'];

export const BasicAuthConfiguration = defineConfiguration('apikit.basicAuth', {
  enabled: field.boolean().default(false),
  authenticate: field.custom<BasicAuthAuthenticate>().default(false),
  proxyMode: field.boolean().default(false),
  header: field.string().optional(),
  strictCredentials: field.boolean().optional(),

  username: field.string().optional(),
  password: field.string().optional(),
});

export type BasicAuthConfig = InferConfiguration<typeof BasicAuthConfiguration>;
