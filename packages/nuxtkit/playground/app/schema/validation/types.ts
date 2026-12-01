import type { ZodType } from 'zod';

export type ValidationExample = { schema: ZodType } & (
  | { input: 'text'; invalid: string; valid: string }
  | { input: 'number'; invalid: number; valid: number }
  | { input: 'sample'; invalid: unknown; valid: unknown }
);

export interface ValidationSection {
  heading?: 'formats' | 'lengths';
  examples: Record<string, ValidationExample>;
}
