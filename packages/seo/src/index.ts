import type { Note } from '@starter/contracts';

export function noteToMarkdown(note: Note, origin: string): string {
  const lines = [`# ${note.title}`, '', note.summary ?? note.body.slice(0, 240), '', '## Evidence', '', note.body, ''];
  if (note.sourceUrl) lines.push(`Source: ${note.sourceUrl}`, '');
  lines.push(`Updated: ${note.updatedAt}`, `Canonical: ${origin}/notes/${note.slug}`);
  return lines.join('\n');
}

export function noteJsonLd(note: Note, origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: note.title,
    description: note.summary ?? note.body.slice(0, 240),
    datePublished: note.publishedAt ?? note.createdAt,
    dateModified: note.updatedAt,
    mainEntityOfPage: `${origin}/notes/${note.slug}`,
    citation: note.sourceUrl || undefined,
    author: { '@type': 'Organization', name: 'Evidence Notes Starter' },
    publisher: { '@type': 'Organization', name: 'Evidence Notes Starter' }
  } as const;
}
