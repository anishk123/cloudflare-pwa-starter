import { z } from 'zod';

export const summarizeNoteOutputSchema = z
  .object({
    summary: z.string().trim().min(1).max(500),
    confidence: z.number().min(0).max(1),
    warnings: z.array(z.string().max(240)).max(10).default([])
  })
  .strict()
  .meta({
    id: 'summarize_note_output',
    title: 'Summarize note structured output',
    description: 'Validated output expected from any model used to summarize a note.'
  });

export type SummarizeNoteOutput = z.infer<typeof summarizeNoteOutputSchema>;
