import { resolveConfiguration } from '@buildplease/core/node';
import { describe, expect, it } from 'vitest';

import { CorsConfiguration } from '@/cors';

const DEFAULT_OPTIONS = {
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
  optionsSuccessStatus: 200,
};

describe('CorsConfiguration', () => {
  it('resolves ApiKit defaults', async () => {
    await expect(resolveConfiguration(CorsConfiguration, {})).resolves.toEqual({
      enabled: false,
      allowAllOrigins: false,
      includeWwwSubdomain: true,
      options: DEFAULT_OPTIONS,
    });
  });

  it('merges consumer options over ApiKit defaults', async () => {
    await expect(
      resolveConfiguration(CorsConfiguration, {
        enabled: true,
        options: {
          origin: 'https://example.com',
          credentials: false,
        },
      }),
    ).resolves.toEqual({
      enabled: true,
      allowAllOrigins: false,
      includeWwwSubdomain: true,
      options: {
        ...DEFAULT_OPTIONS,
        origin: 'https://example.com',
        credentials: false,
      },
    });
  });
});
