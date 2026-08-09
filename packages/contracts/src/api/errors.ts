import { z } from 'zod';
import { requestIdSchema } from '../common/primitives';

export const errorCodeSchema = z.enum([
  'BAD_REQUEST',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'RATE_LIMITED',
  'INTERNAL_ERROR'
]);

export const apiErrorSchema = z
  .object({
    error: z
      .object({
        code: errorCodeSchema,
        message: z.string(),
        requestId: requestIdSchema.optional(),
        details: z.record(z.string(), z.unknown()).optional()
      })
      .strict()
  })
  .strict()
  .meta({ id: 'api_error', title: 'API error envelope' });

export type ApiError = z.infer<typeof apiErrorSchema>;
