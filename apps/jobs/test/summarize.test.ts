import { describe, expect, it } from 'vitest';
import { summarize } from '../src/summarize';

describe('deterministic example summarizer', () => {
  it('returns the first sentence when it is concise', () =>
    expect(summarize('Evidence is clear. More detail follows.')).toBe('Evidence is clear.'));
  it('caps long text without requiring an AI provider', () =>
    expect(summarize('x'.repeat(400)).length).toBeLessThanOrEqual(243));
});
