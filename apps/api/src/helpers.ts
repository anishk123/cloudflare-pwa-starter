import type { Note } from '@starter/contracts';
import { noteToMarkdown } from '@starter/seo';

export function makeSlug(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'note'
  );
}

export function publicRepresentation(note: Note, origin: string, accept: string): Response {
  const headers = { Vary: 'Accept', 'Cache-Control': 'public, max-age=60, s-maxage=300' };
  if (accept.includes('text/markdown')) {
    return new Response(noteToMarkdown(note, origin), {
      headers: { ...headers, 'Content-Type': 'text/markdown; charset=utf-8' }
    });
  }
  return Response.json(note, { headers });
}
