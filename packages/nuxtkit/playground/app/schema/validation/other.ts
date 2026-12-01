import { z } from 'zod';

import type { ValidationSection } from './types';

export const otherSections: readonly ValidationSection[] = [
  {
    examples: {
      missing: {
        input: 'sample',
        schema: z.string(),
        invalid: undefined,
        valid: 'A',
      },
      nullValue: {
        input: 'sample',
        schema: z.string(),
        invalid: null,
        valid: 'A',
      },
      wrongType: {
        input: 'sample',
        schema: z.string(),
        invalid: 27,
        valid: 'A',
      },
      literal: {
        input: 'sample',
        schema: z.literal('a'),
        invalid: 'b',
        valid: 'a',
      },
      union: {
        input: 'sample',
        schema: z.union([z.number(), z.boolean()]),
        invalid: 'A',
        valid: 1,
      },
    },
  },
];
