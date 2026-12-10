import type { ConfigurationController } from '@/configuration';
import type { CorsConfig } from '@/cors';

const LOG_PREFIX = '[ApiKit:Configuration]';

export const ConfigurationAlert = {
  Debug: `${LOG_PREFIX} Debug mode is on.`,
  CorsAllOriginsWithCredentials: `${LOG_PREFIX} CORS allows every origin with credentials.`,
  CorsWithoutOrigin: `${LOG_PREFIX} CORS is enabled without an origin.`,
} as const;

export type ConfigurationAlertInput = Pick<ConfigurationController, 'isDebug' | 'cors'>;

export function makeConfigurationAlerts(configuration: ConfigurationAlertInput): readonly string[] {
  const alerts: string[] = [];

  if (configuration.isDebug) alerts.push(ConfigurationAlert.Debug);
  if (allowsAllOriginsWithCredentials(configuration.cors))
    alerts.push(ConfigurationAlert.CorsAllOriginsWithCredentials);
  if (lacksOrigin(configuration.cors)) alerts.push(ConfigurationAlert.CorsWithoutOrigin);

  return alerts;
}

function allowsAllOriginsWithCredentials(cors: CorsConfig): boolean {
  return cors.enabled && cors.allowAllOrigins && cors.options.credentials === true;
}

function lacksOrigin(cors: CorsConfig): boolean {
  return cors.enabled && !cors.allowAllOrigins && cors.options.origin === undefined;
}
