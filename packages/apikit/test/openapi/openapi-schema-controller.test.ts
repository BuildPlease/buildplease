import { OpenAPISchemaControllerImpl } from '@src-internal/openapi/openapi-schema-controller';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { OpenAPISchemaMediaType } from '@/openapi';

describe('OpenAPISchemaController', () => {
  it('only declares supplied media types', () => {
    const controller = new OpenAPISchemaControllerImpl();
    const response = controller.makeResponse('OK', {
      'application/json': {
        schema: { type: 'string' },
        examples: { sample: { summary: 'Example', value: 'sample' } },
      },
    });

    expectTypeOf(response.content['application/json']).toEqualTypeOf<OpenAPISchemaMediaType | undefined>();
    expect(response.content['text/html']).toBeUndefined();
    expect(response.content['application/json']).toEqual({
      schema: { type: 'string' },
      examples: { sample: { summary: 'Example', value: 'sample' } },
    });
  });
});
