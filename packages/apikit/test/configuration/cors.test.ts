import { resolveConfiguration } from '@buildplease/core/node';
import { describe, expect, it } from 'vitest';

import { CorsConfiguration } from '@/cors';

const DEFAULT_OPTIONS = {
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
  optionsSuccessStatus: 200,
};

describe('CorsConfiguration', () => {
  const sut = CorsConfiguration;

  it('given consumer options, when it is resolved, then they are merged over the ApiKit defaults', async () => {
    const input = { enabled: true, options: { origin: 'https://example.com', credentials: false } };

    const config = await resolveConfiguration(sut, input);

    expect(config).toEqual({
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
