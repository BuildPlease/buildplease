import { z } from 'zod';

import type { ValidationSection } from './types';

const referenceDate = new Date(2030, 5, 15, 12);
const earlierDate = new Date(2030, 5, 14, 12);
const laterDate = new Date(2030, 5, 16, 12);

export const dateSections: readonly ValidationSection[] = [
  {
    examples: {
      date: {
        schema: z.iso.date(),
        invalid: '2030-02-31',
        valid: '2030-02-28',
        input: 'text',
      },
      time: {
        schema: z.iso.time(),
        invalid: '25:00',
        valid: '09:30',
        input: 'text',
      },
      dateTime: {
        schema: z.iso.datetime(),
        invalid: '2030-06-15',
        valid: '2030-06-15T09:30:00Z',
        input: 'text',
      },
      duration: {
        schema: z.iso.duration(),
        invalid: '2:30',
        valid: 'PT2H30M',
        input: 'text',
      },
      dateMin: {
        input: 'sample',
        schema: z.date().min(referenceDate),
        invalid: earlierDate,
        valid: referenceDate,
      },
      dateMax: {
        input: 'sample',
        schema: z.date().max(referenceDate),
        invalid: laterDate,
        valid: referenceDate,
      },
    },
  },
];
