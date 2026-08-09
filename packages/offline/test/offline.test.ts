import { describe, expect, it } from 'vitest';
import { nextBackoffMs } from '../src/index';
describe('offline retry policy', () => {
  it('caps exponential backoff', () => expect(nextBackoffMs(20)).toBe(30_000));
});
