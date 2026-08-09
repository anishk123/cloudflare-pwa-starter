import { useEffect, useState } from 'react';
import type { MetaFunction } from 'react-router';
import type { Note } from '@starter/contracts';
import { flushOutbox, queueNote } from '../lib/offline.client';

export const meta: MetaFunction = () => [
  { title: 'Evidence Notes — Cloudflare PWA Starter' },
  { name: 'description', content: 'A Cloudflare-native PWA example using React Router, Hono, D1, R2 and Queues.' }
];

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [message, setMessage] = useState('');
  async function refresh() {
    const response = await fetch('/api/notes');
    if (response.ok) setNotes(await response.json());
  }
  useEffect(() => {
    void refresh();
    const sync = () =>
      void flushOutbox()
        .then(refresh)
        .catch(() => undefined);
    addEventListener('online', sync);
    return () => removeEventListener('online', sync);
  }, []);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get('title')),
      body: String(form.get('body')),
      sourceUrl: String(form.get('sourceUrl') || '')
    };
    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error();
      setMessage('Saved and queued for background processing.');
      event.currentTarget.reset();
      await refresh();
    } catch {
      await queueNote(payload);
      setMessage('Offline: saved locally and will sync when connectivity returns.');
      event.currentTarget.reset();
    }
  }
  return (
    <main className="shell">
      <header>
        <p className="eyebrow">Generic Cloudflare starter</p>
        <h1>Evidence Notes</h1>
        <p>Create an evidence-backed note, process it through a Queue, and publish it as HTML, Markdown or JSON.</p>
      </header>
      <section className="card">
        <h2>New note</h2>
        <form onSubmit={submit}>
          <label>
            Title
            <input required name="title" maxLength={160} />
          </label>
          <label>
            Evidence
            <textarea required name="body" rows={6} />
          </label>
          <label>
            Source URL
            <input name="sourceUrl" type="url" placeholder="https://example.com/source" />
          </label>
          <button type="submit">Save note</button>
        </form>
        {message && <p role="status">{message}</p>}
      </section>
      <section>
        <h2>Notes</h2>
        <div className="grid">
          {notes.map((note) => (
            <article className="card" key={note.id}>
              <span className="badge">{note.status}</span>
              <h3>{note.title}</h3>
              <p>{note.summary ?? note.body.slice(0, 140)}</p>
              {note.status !== 'published' ? (
                <button
                  onClick={async () => {
                    await fetch(`/api/notes/${note.id}/publish`, { method: 'POST' });
                    await refresh();
                  }}
                >
                  Publish
                </button>
              ) : (
                <a href={`/notes/${note.slug}`}>View public page</a>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
