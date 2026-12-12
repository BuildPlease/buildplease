import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';
import type { RouteOptions } from 'fastify';

export type MetricsEndpoint = string | null | RouteOptions;

export interface MetricsDefaultConfig {
  readonly enabled: boolean;
}

export interface MetricsRouteConfig {
  readonly enabled?:
    | boolean
    | {
        readonly histogram?: boolean;
        readonly summary?: boolean;
      };

  readonly registeredRoutesOnly?: boolean;
  readonly groupStatusCodes?: boolean;
  readonly routeBlacklist?: readonly (string | RegExp)[];
  readonly methodBlacklist?: readonly string[];
  readonly invalidRouteGroup?: string;
}

const DEFAULT_METRICS_ENDPOINT = '/metrics';
const DEFAULT_METRICS_NAME = 'metrics';

export const MetricsConfiguration = defineConfiguration('apikit.metrics', {
  enabled: field.boolean().default(false),
  endpoint: field.custom<MetricsEndpoint>().default(DEFAULT_METRICS_ENDPOINT),
  name: field.nonBlankString().default(DEFAULT_METRICS_NAME),
  defaultMetrics: field.custom<MetricsDefaultConfig>().default({ enabled: true }),
  routeMetrics: field.custom<MetricsRouteConfig>().default({ enabled: true }),
  clearRegisterOnInit: field.boolean().default(false),
});

export type MetricsConfig = InferConfiguration<typeof MetricsConfiguration>;
