import { resolveConfiguration } from '@buildplease/core/node';
import { ConfigurationAlert, makeConfigurationAlerts } from '@src-internal/configuration/configuration-alerts';
import { describe, expect, it } from 'vitest';

import { type CorsConfig, CorsConfiguration } from '@/cors';

describe('Configuration alerts', () => {
  it('stays silent for a safe configuration', async () => {
    const cors = await resolveCors({ enabled: true, options: { origin: 'https://example.com' } });

    expect(makeConfigurationAlerts({ isDebug: false, cors: cors })).toEqual([]);
  });

  it('reports debug mode and every origin allowed with credentials', async () => {
    const cors = await resolveCors({ enabled: true, allowAllOrigins: true });

    expect(makeConfigurationAlerts({ isDebug: true, cors: cors })).toEqual([
      ConfigurationAlert.Debug,
      ConfigurationAlert.CorsAllOriginsWithCredentials,
    ]);
  });

  it('reports CORS enabled without an origin', async () => {
    const cors = await resolveCors({ enabled: true });

    expect(makeConfigurationAlerts({ isDebug: false, cors: cors })).toEqual([ConfigurationAlert.CorsWithoutOrigin]);
  });
});

function resolveCors(input: Parameters<typeof CorsConfiguration>[0]): Promise<CorsConfig> {
  return resolveConfiguration(CorsConfiguration, input);
}
