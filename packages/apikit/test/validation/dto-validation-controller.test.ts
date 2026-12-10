import { LoggerImpl } from '@buildplease/core/node';
import { DTOValidationControllerImpl } from '@src-internal/validation/dto-validation-controller';
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { z } from 'zod';

import { ConfigurationControllerImpl } from '@/configuration';
import type { DTOValidationController } from '@/validation';

function makeController(): DTOValidationController {
  const configuration = new ConfigurationControllerImpl();
  vi.spyOn(configuration, 'isDebug', 'get').mockReturnValue(false);

  return new DTOValidationControllerImpl(configuration, new LoggerImpl({ enabled: false }));
}

describe('DTOValidationController', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('infers transformed output for both public validation methods', async () => {
    const controller = makeController();
    const schema = z.string().transform((value) => value.length);
    const output = controller.validate(schema, 'abc');
    const asyncOutput = controller.validateAsync(schema, 'abc');

    expectTypeOf(output).toEqualTypeOf<number>();
    expectTypeOf(asyncOutput).toEqualTypeOf<Promise<number>>();
    expect(output).toBe(3);
    await expect(asyncOutput).resolves.toBe(3);
  });

  it('returns the owned API validation error for invalid input', async () => {
    const controller = makeController();
    const schema = z.object({ name: z.string() });

    await expect(controller.validateAsync(schema, { name: 123 })).rejects.toMatchObject({
      code: 'INVALID_PROPERTIES',
      details: { issues: [{ path: ['name'] }] },
    });
  });
});
