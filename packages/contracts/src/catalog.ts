import { z } from 'zod';
import { actorSchema } from './auth/actor';
import { apiErrorSchema } from './api/errors';
import { getNoteResponseSchema, listNotesResponseSchema, publishNoteResponseSchema } from './api/notes';
import { noteSchema, createNoteInputSchema } from './entities/note';
import { syncBatchSchema, syncBatchResponseSchema } from './events/sync';
import { queueMessageSchema } from './jobs/note-jobs';
import { summarizeNoteOutputSchema } from './llm/summarize';
import { attachmentUploadResponseSchema } from './uploads/attachment';

export const contractCatalog = {
  actor: actorSchema,
  apiError: apiErrorSchema,
  createNoteInput: createNoteInputSchema,
  note: noteSchema,
  getNoteResponse: getNoteResponseSchema,
  listNotesResponse: listNotesResponseSchema,
  publishNoteResponse: publishNoteResponseSchema,
  syncBatch: syncBatchSchema,
  syncBatchResponse: syncBatchResponseSchema,
  queueMessage: queueMessageSchema,
  summarizeNoteOutput: summarizeNoteOutputSchema,
  attachmentUploadResponse: attachmentUploadResponseSchema
} as const;

export type ContractName = keyof typeof contractCatalog;

export function contractJsonSchemas() {
  return Object.fromEntries(
    Object.entries(contractCatalog).map(([name, schema]) => [name, z.toJSONSchema(schema, { target: 'draft-2020-12' })])
  );
}
