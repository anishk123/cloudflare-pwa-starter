import { z } from 'zod';
import { idSchema } from '../common/primitives';

export const roleSchema = z.enum(['owner', 'admin', 'member', 'viewer']);
export const actorSchema = z
  .object({
    userId: idSchema,
    tenantId: idSchema,
    roles: z.array(roleSchema).min(1)
  })
  .strict()
  .meta({ id: 'actor', title: 'Authenticated actor' });

export type Role = z.infer<typeof roleSchema>;
export type Actor = z.infer<typeof actorSchema>;
