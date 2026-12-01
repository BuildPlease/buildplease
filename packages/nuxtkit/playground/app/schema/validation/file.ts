import { z } from 'zod';

import type { ValidationSection } from './types';

function file(text: string, type = 'text/plain'): File {
  return new File([text], 'sample.txt', { type: type });
}

export const fileSections: readonly ValidationSection[] = [
  {
    examples: {
      fileMin: {
        input: 'sample',
        schema: z.file().min(1),
        invalid: file(''),
        valid: file('A'),
      },
      fileMax: {
        input: 'sample',
        schema: z.file().max(4),
        invalid: file('ABCDE'),
        valid: file('ABCD'),
      },
      fileType: {
        input: 'sample',
        schema: z.file().mime('text/plain'),
        invalid: file('A', 'application/octet-stream'),
        valid: file('A'),
      },
    },
  },
];
