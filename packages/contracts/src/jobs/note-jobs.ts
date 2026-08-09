import { z } from 'zod';
import { idSchema } from '../common/primitives';

export const summarizeNoteJobSchema = z
  .object({
    version: z.literal(1),
    type: z.literal('note.summarize'),
    jobId: idSchema,
    noteId: idSchema,
    attempt: z.number().int().nonnegative().optional()
  })
  .strict()
  .meta({ id: 'summarize_note_job', title: 'Summarize note job' });

export const queueMessageSchema = z.discriminatedUnion('type', [summarizeNoteJobSchema]).meta({
  id: 'queue_message',
  title: 'Queue message'
});

export type SummarizeNoteJob = z.infer<typeof summarizeNoteJobSchema>;
export type QueueMessage = z.infer<typeof queueMessageSchema>;
