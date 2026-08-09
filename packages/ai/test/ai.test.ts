import { describe, expect, it } from 'vitest';
import { summarizeNoteOutputSchema } from '@starter/contracts';
import { parseStructuredOutput } from '../src/index';
describe('structured AI output', () => {
  it('rejects invalid model output', () =>
    expect(() => parseStructuredOutput(summarizeNoteOutputSchema, { summary: '', confidence: 5 })).toThrow());
});
