import { describe, expect, it } from 'vitest';
import { slugify } from '../src/index';
describe('slugify', () => {
  it('creates stable URL slugs', () => expect(slugify('  Evidence & Claims  ')).toBe('evidence-claims'));
});
