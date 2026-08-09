import type { LoaderFunctionArgs, MetaFunction } from 'react-router';
import { data, useLoaderData } from 'react-router';
import type { Note } from '@starter/contracts';
import { noteJsonLd } from '@starter/seo';
import { cloudflareContext } from '../lib/cloudflare-context';

export async function loader({ params, context, request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { env } = context.get(cloudflareContext);
  const response = await env.API.fetch(`https://api.internal/public/notes/${params.slug}`, {
    headers: { accept: 'application/json' }
  });
  if (!response.ok) throw data('Not found', { status: 404 });
  return { note: (await response.json()) as Note, origin: url.origin };
}
export const meta: MetaFunction<typeof loader> = ({ loaderData }) =>
  loaderData
    ? [
        { title: `${loaderData.note.title} — Evidence Notes` },
        { name: 'description', content: loaderData.note.summary ?? loaderData.note.body.slice(0, 160) },
        { tagName: 'link', rel: 'canonical', href: `${loaderData.origin}/notes/${loaderData.note.slug}` }
      ]
    : [];
export default function PublicNote() {
  const { note, origin } = useLoaderData<typeof loader>();
  const jsonLd = noteJsonLd(note, origin);
  return (
    <main className="article">
      <a href="/">← Evidence Notes</a>
      <article>
        <p className="eyebrow">Published evidence note</p>
        <h1>{note.title}</h1>
        {note.summary && <p className="lede">{note.summary}</p>}
        <h2>Evidence</h2>
        <p>{note.body}</p>
        {note.sourceUrl && (
          <p>
            Source:{' '}
            <a href={note.sourceUrl} rel="nofollow">
              {note.sourceUrl}
            </a>
          </p>
        )}
        <p>
          <small>Updated {new Date(note.updatedAt).toLocaleDateString()}</small>
        </p>
        <nav aria-label="Alternative representations">
          <a href={`/api/public/notes/${note.slug}`} type="application/json">
            JSON
          </a>{' '}
          ·{' '}
          <a
            href={`/api/public/notes/${note.slug}`}
            onClick={(e) => {
              e.preventDefault();
              fetch(`/api/public/notes/${note.slug}`, { headers: { accept: 'text/markdown' } })
                .then((r) => r.text())
                .then((t) => {
                  const w = open();
                  w?.document.write(
                    `<pre>${t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)}</pre>`
                  );
                });
            }}
          >
            Markdown
          </a>
        </nav>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
