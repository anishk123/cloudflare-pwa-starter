import { z } from 'zod';
import { createNoteInputSchema, noteSchema } from '../entities/note';

export const syncOperationSchema = z
  .discriminatedUnion('kind', [
    z
      .object({
        operationId: z.string().min(8).max(128),
        kind: z.literal('note.create'),
        payload: createNoteInputSchema,
        createdAt: z.iso.datetime({ offset: true }).optional()
      })
      .strict()
  ])
  .meta({ id: 'sync_operation', title: 'Offline sync operation' });

export const syncBatchSchema = z
  .object({
    operations: z.array(syncOperationSchema).min(1).max(50)
  })
  .strict()
  .meta({ id: 'sync_batch', title: 'Offline sync batch' });

export const syncResultSchema = z
  .object({
    operationId: z.string(),
    note: noteSchema,
    replayed: z.boolean()
  })
  .strict();

export const syncBatchResponseSchema = z
  .object({
    results: z.array(syncResultSchema)
  })
  .strict()
  .meta({ id: 'sync_batch_response', title: 'Offline sync batch response' });

export type SyncOperation = z.infer<typeof syncOperationSchema>;
export type SyncBatch = z.infer<typeof syncBatchSchema>;
export type SyncBatchResponse = z.infer<typeof syncBatchResponseSchema>;
