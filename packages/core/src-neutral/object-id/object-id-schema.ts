import { ObjectId } from '@neutral/object-id/object-id';
import { z } from 'zod';

export const ObjectIdSchema = z
  .string()
  .trim()
  .min(1)
  .transform((value) => new ObjectId(value));

export type ObjectIdDTO = z.input<typeof ObjectIdSchema>;
