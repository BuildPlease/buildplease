import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';
import type { FastifyCorsOptions } from '@fastify/cors';

export type CorsOptions = FastifyCorsOptions;

const DEFAULT_CORS_OPTIONS: CorsOptions = {
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
  optionsSuccessStatus: 200,
};

export const CorsConfiguration = defineConfiguration('apikit.cors', {
  enabled: field.boolean().default(false),
  allowAllOrigins: field.boolean().default(false),
  includeWwwSubdomain: field.boolean().default(true),
  options: field.custom<CorsOptions>().default({}).map(resolveCorsOptions),
});

export type CorsConfig = InferConfiguration<typeof CorsConfiguration>;

function resolveCorsOptions(options: CorsOptions): CorsOptions {
  return {
    ...DEFAULT_CORS_OPTIONS,
    ...options,
  };
}
