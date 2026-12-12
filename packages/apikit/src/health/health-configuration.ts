import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';
import { resolveRoutePath } from '@src-internal/configuration/route-path';

const DEFAULT_HEALTH_URL = '/health';
const PRESSURE_LIMIT_DISABLED = 0;

export const HealthConfiguration = defineConfiguration('apikit.health', {
  enabled: field.boolean().default(true),
  url: field.nonBlankString().default(DEFAULT_HEALTH_URL).map(resolveHealthUrl),
  pressure: {
    maxEventLoopDelay: field.number().default(PRESSURE_LIMIT_DISABLED),
    maxHeapUsedBytes: field.number().default(PRESSURE_LIMIT_DISABLED),
    maxRssBytes: field.number().default(PRESSURE_LIMIT_DISABLED),
    maxEventLoopUtilization: field.number().default(PRESSURE_LIMIT_DISABLED),
  },
});

export type HealthConfig = InferConfiguration<typeof HealthConfiguration>;

function resolveHealthUrl(url: string): string {
  return resolveRoutePath(url, 'apikit.health.url');
}
