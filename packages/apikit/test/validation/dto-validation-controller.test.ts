import { LoggerImpl } from '@buildplease/core/node';
import { DTOValidationControllerImpl } from '@src-internal/validation/dto-validation-controller';
import { beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';

import { ApiError } from '@/error';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const SCHEMA = z.object({ name: z.string() });
const INVALID_INPUT = { name: 123 };

describe('DTOValidationController', () => {
  let sut: DTOValidationControllerImpl;

  beforeEach(() => {
    const configuration = makeConfigurationControllerFixture({ isDebug: false });
    sut = new DTOValidationControllerImpl(configuration, new LoggerImpl({ enabled: false }));
  });

  it.each([
    ['validate', async () => sut.validate(SCHEMA, INVALID_INPUT)],
    ['validateAsync', () => sut.validateAsync(SCHEMA, INVALID_INPUT)],
  ])(
    'given invalid input, when it is checked by %s, then it fails with a 400 API error naming the property',
    async (_name, validate) => {
      const promise = validate();

      await expect(promise).rejects.toThrow(ApiError);
      await expect(promise).rejects.toMatchObject({ statusCode: 400, details: { issues: [{ path: ['name'] }] } });
    },
  );
});
