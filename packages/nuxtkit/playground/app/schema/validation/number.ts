import { z } from 'zod';

import type { ValidationSection } from './types';

export const numberSections: readonly ValidationSection[] = [
  {
    examples: {
      valueMin: {
        schema: z.number().min(3),
        invalid: 2,
        valid: 3,
        input: 'number',
      },
      valueMax: {
        schema: z.number().max(5),
        invalid: 6,
        valid: 5,
        input: 'number',
      },
      valueAbove: {
        schema: z.number().gt(1.5),
        invalid: 1.5,
        valid: 2,
        input: 'number',
      },
      valueBelow: {
        schema: z.number().lt(3),
        invalid: 3,
        valid: 2,
        input: 'number',
      },
      integer: {
        schema: z.int(),
        invalid: 1.5,
        valid: 2,
        input: 'number',
      },
      multiple: {
        schema: z.number().multipleOf(3),
        invalid: 4,
        valid: 6,
        input: 'number',
      },
    },
  },
];
