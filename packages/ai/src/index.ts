import type { z } from 'zod';

export class StructuredOutputError extends Error {
  constructor(public readonly issues: readonly unknown[]) {
    super('Model output did not match the required contract');
  }
}

export function parseStructuredOutput<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new StructuredOutputError(result.error.issues);
  return result.data;
}
