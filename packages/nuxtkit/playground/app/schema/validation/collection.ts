import { z } from 'zod';

import type { ValidationSection } from './types';

export const collectionSections: readonly ValidationSection[] = [
  {
    examples: {
      selection: {
        input: 'sample',
        schema: z.enum(['small', 'medium', 'large']),
        invalid: 'other',
        valid: 'small',
      },
      itemsMin: {
        input: 'sample',
        schema: z.array(z.string()).min(1),
        invalid: [],
        valid: ['A'],
      },
      itemsMax: {
        input: 'sample',
        schema: z.set(z.string()).max(4),
        invalid: new Set(['A', 'B', 'C', 'D', 'E']),
        valid: new Set(['A']),
      },
      itemsExact: {
        input: 'sample',
        schema: z.array(z.string()).length(5),
        invalid: ['A'],
        valid: ['A', 'B', 'C', 'D', 'E'],
      },
      invalidKey: {
        input: 'sample',
        schema: z.record(z.string().startsWith('en-'), z.string()),
        invalid: { sk: 'Hello' },
        valid: { 'en-GB': 'Hello' },
      },
      invalidElement: {
        input: 'sample',
        schema: z.map(z.object({ id: z.number() }), z.string()),
        invalid: new Map([[{ id: 1 }, 2]]),
        valid: new Map([[{ id: 1 }, 'A']]),
      },
      extraKey: {
        input: 'sample',
        schema: z.strictObject({ name: z.string() }),
        invalid: { name: 'Alex', extra: 'A' },
        valid: { name: 'Alex' },
      },
    },
  },
];
