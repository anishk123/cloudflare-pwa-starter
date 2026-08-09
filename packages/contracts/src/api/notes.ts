import { z } from 'zod';
import { noteSchema } from '../entities/note';

export const listNotesResponseSchema = z.array(noteSchema).meta({
  id: 'list_notes_response',
  title: 'List notes response'
});

export const createNoteResponseSchema = noteSchema.meta({
  id: 'create_note_response',
  title: 'Create note response'
});

export const getNoteResponseSchema = noteSchema.meta({
  id: 'get_note_response',
  title: 'Get note response'
});

export const publishNoteResponseSchema = z
  .object({ ok: z.literal(true) })
  .strict()
  .meta({
    id: 'publish_note_response',
    title: 'Publish note response'
  });
