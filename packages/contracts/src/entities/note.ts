import { z } from 'zod';
import { idSchema, isoDateTimeSchema, slugSchema } from '../common/primitives';

export const noteStatusSchema = z.enum(['draft', 'processing', 'ready', 'published']).meta({
  id: 'note_status',
  title: 'Note status'
});

export const createNoteInputSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    body: z.string().trim().min(1).max(50_000),
    sourceUrl: z.union([z.url(), z.literal('')]).optional()
  })
  .strict()
  .meta({
    id: 'create_note_input',
    title: 'Create note input',
    description: 'User-controlled fields accepted when creating an evidence note.'
  });

export const noteSchema = createNoteInputSchema
  .extend({
    id: idSchema,
    slug: slugSchema,
    summary: z.string().max(2_000).nullable(),
    status: noteStatusSchema,
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema,
    publishedAt: isoDateTimeSchema.nullable()
  })
  .strict()
  .meta({
    id: 'note',
    title: 'Evidence note',
    description: 'Canonical evidence note returned by the API.'
  });

export type NoteStatus = z.infer<typeof noteStatusSchema>;
export type CreateNoteInput = z.infer<typeof createNoteInputSchema>;
export type Note = z.infer<typeof noteSchema>;
