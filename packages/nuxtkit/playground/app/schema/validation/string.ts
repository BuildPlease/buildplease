import { z } from 'zod';

import type { ValidationSection } from './types';

export function makeStringSections(overrideEmail: () => string): readonly ValidationSection[] {
  const validIdentifier = '01234567-89ab-4def-8abc-0123456789ab';

  return [
    {
      heading: 'formats',
      examples: {
        required: {
          schema: z.string().trim().min(1),
          invalid: '',
          valid: 'Alex',
          input: 'text',
        },
        email: {
          schema: z.email(),
          invalid: 'alex@',
          valid: 'alex@example.com',
          input: 'text',
        },
        website: {
          schema: z.url(),
          invalid: 'example',
          valid: 'https://example.com',
          input: 'text',
        },
        identifier: {
          schema: z.uuid(),
          invalid: '123',
          valid: validIdentifier,
          input: 'text',
        },
        phone: {
          schema: z.e164(),
          invalid: '12345',
          valid: '+421901234567',
          input: 'text',
        },
        regex: {
          schema: z.string().regex(/^[A-Z]{3}$/),
          invalid: 'abc',
          valid: 'ABC',
          input: 'text',
        },
        startsWith: {
          schema: z.string().startsWith('AB'),
          invalid: '123',
          valid: 'AB123',
          input: 'text',
        },
        endsWith: {
          schema: z.string().endsWith('.txt'),
          invalid: 'notes',
          valid: 'notes.txt',
          input: 'text',
        },
        includes: {
          schema: z.string().includes('-'),
          invalid: 'A1',
          valid: 'A-1',
          input: 'text',
        },
        unknownFormat: {
          schema: z.hash('sha256'),
          invalid: 'A',
          valid: 'a'.repeat(64),
          input: 'text',
        },
        custom: {
          schema: z.string().refine((value) => value === value.trim()),
          invalid: ' A',
          valid: 'A',
          input: 'text',
        },
        override: {
          schema: z.email({ error: overrideEmail }),
          invalid: 'alex',
          valid: 'alex@example.com',
          input: 'text',
        },
      },
    },
    {
      heading: 'lengths',
      examples: {
        length1: {
          schema: z.string().length(1),
          invalid: '',
          valid: 'A',
          input: 'text',
        },
        length2: {
          schema: z.string().min(2),
          invalid: 'A',
          valid: 'AB',
          input: 'text',
        },
        length4: {
          schema: z.string().min(4),
          invalid: 'A',
          valid: 'ABCD',
          input: 'text',
        },
        length5: {
          schema: z.string().min(5),
          invalid: 'A',
          valid: 'ABCDE',
          input: 'text',
        },
        length7: {
          schema: z.string().min(7),
          invalid: 'A',
          valid: 'ABCDEFG',
          input: 'text',
        },
        length21: {
          schema: z.string().min(21),
          invalid: 'A',
          valid: 'ABCDEFGHIJKLMNOPQRSTU',
          input: 'text',
        },
        lengthMax: {
          schema: z.string().max(4),
          invalid: 'ABCDE',
          valid: 'ABCD',
          input: 'text',
        },
        lengthZero: {
          schema: z.string().max(0),
          invalid: 'A',
          valid: '',
          input: 'text',
        },
      },
    },
  ];
}
