import { describe, expect, it } from 'vitest';
import { makeSlug, publicRepresentation } from '../src/helpers';

const note = {
  id: 'n1',
  slug: 'hello-world',
  title: 'Hello World',
  body: 'Evidence body',
  sourceUrl: '',
  summary: null,
  status: 'published' as const,
  createdAt: '2026-08-06T00:00:00.000Z',
  updatedAt: '2026-08-06T00:00:00.000Z',
  publishedAt: '2026-08-06T00:00:00.000Z'
};

describe('API helpers', () => {
  it('creates stable URL-safe slugs', () =>
    expect(makeSlug('  A Claim: With Evidence! ')).toBe('a-claim-with-evidence'));
  it('returns markdown when explicitly requested', () => {
    const response = publicRepresentation(note, 'https://example.com', 'text/markdown');
    expect(response.headers.get('content-type')).toContain('text/markdown');
    expect(response.headers.get('vary')).toBe('Accept');
  });
  it('returns JSON when explicitly requested', async () => {
    const response = publicRepresentation(note, 'https://example.com', 'application/json');
    const body = (await response.json()) as { title: string };
    expect(body.title).toBe('Hello World');
  });
});
