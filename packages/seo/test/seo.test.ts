import { describe, expect, it } from 'vitest';
import { noteJsonLd, noteToMarkdown } from '../src/index';

const note = {
  id: 'n1',
  slug: 'verified-claim',
  title: 'Verified claim',
  body: 'The supporting detail.',
  sourceUrl: 'https://example.com/source',
  summary: 'A concise summary.',
  status: 'published' as const,
  createdAt: '2026-08-06T00:00:00.000Z',
  updatedAt: '2026-08-06T01:00:00.000Z',
  publishedAt: '2026-08-06T01:00:00.000Z'
};

describe('public representations', () => {
  it('renders fact-dense markdown with source provenance', () => {
    const markdown = noteToMarkdown(note, 'https://starter.example');
    expect(markdown).toContain('# Verified claim');
    expect(markdown).toContain('Source: https://example.com/source');
    expect(markdown).toContain('Canonical: https://starter.example/notes/verified-claim');
  });

  it('generates JSON-LD matching visible article data', () => {
    const jsonLd = noteJsonLd(note, 'https://starter.example');
    expect(jsonLd['@type']).toBe('Article');
    expect(jsonLd.headline).toBe('Verified claim');
    expect(jsonLd.mainEntityOfPage).toBe('https://starter.example/notes/verified-claim');
  });
});
