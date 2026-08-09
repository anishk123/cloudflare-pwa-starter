import { describe, expect, it } from 'vitest';
import {
  contractJsonSchemas,
  createNoteInputSchema,
  getNoteResponseSchema,
  queueMessageSchema,
  summarizeNoteOutputSchema,
  syncBatchSchema
} from '../src/index';

describe('contracts', () => {
  it('rejects empty note titles and unknown fields', () => {
    expect(createNoteInputSchema.safeParse({ title: '', body: 'Evidence' }).success).toBe(false);
    expect(createNoteInputSchema.safeParse({ title: 'Valid', body: 'Evidence', unexpected: true }).success).toBe(false);
  });

  it('accepts an idempotent offline sync operation', () => {
    const result = syncBatchSchema.parse({
      operations: [
        { operationId: 'op_12345678', kind: 'note.create', payload: { title: 'A claim', body: 'Supported text' } }
      ]
    });
    expect(result.operations[0].operationId).toBe('op_12345678');
  });

  it('accepts a canonical note and rejects unknown fields', () => {
    const note = getNoteResponseSchema.parse({
      id: 'b6a012e2-3fdb-40cd-a53e-ee648803966c',
      slug: 'synced-note-b6a012e2',
      title: 'A claim',
      body: 'Supported text',
      sourceUrl: '',
      summary: null,
      status: 'ready',
      createdAt: '2026-08-08T12:00:00.000Z',
      updatedAt: '2026-08-08T12:00:00.000Z',
      publishedAt: null
    });
    expect(note.id).toBe('b6a012e2-3fdb-40cd-a53e-ee648803966c');
    expect(getNoteResponseSchema.safeParse({ ...note, unexpected: true }).success).toBe(false);
  });

  it('rejects unknown queue message types', () => {
    expect(queueMessageSchema.safeParse({ version: 1, type: 'unknown', noteId: 'n1', jobId: 'j1' }).success).toBe(
      false
    );
  });

  it('validates model outputs before persistence', () => {
    expect(
      summarizeNoteOutputSchema.parse({ summary: 'Supported summary', confidence: 0.9, warnings: [] }).confidence
    ).toBe(0.9);
    expect(summarizeNoteOutputSchema.safeParse({ summary: '', confidence: 2 }).success).toBe(false);
  });

  it('exports every public contract as JSON Schema', () => {
    const schemas = contractJsonSchemas();
    expect(Object.keys(schemas)).toContain('queueMessage');
    expect(schemas.note).toMatchObject({ type: 'object' });
  });
});
