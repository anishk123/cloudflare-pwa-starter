import { z } from 'zod';

export const commonRuntimeEnvSchema = z
  .object({
    ENVIRONMENT: z.enum(['local', 'preview', 'production']).default('local'),
    PUBLIC_ORIGIN: z.url().optional()
  })
  .passthrough();

export function parseRuntimeEnv<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  return schema.parse(value);
}
