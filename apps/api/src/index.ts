import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import {
  apiErrorSchema,
  attachmentContentTypeSchema,
  attachmentUploadResponseSchema,
  createNoteInputSchema,
  getNoteResponseSchema,
  listNotesResponseSchema,
  noteSchema,
  publishNoteResponseSchema,
  queueMessageSchema,
  syncBatchResponseSchema,
  syncBatchSchema,
  type Note
} from '@starter/contracts';
import { jobs, notes, syncOperations } from '@starter/database';
import { makeSlug, publicRepresentation } from './helpers';

type Bindings = { DB: D1Database; ATTACHMENTS: R2Bucket; JOBS: Queue; PUBLIC_ORIGIN?: string };
const app = new Hono<{ Bindings: Bindings; Variables: { requestId: string } }>();
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

app.use('*', async (c, next) => {
  const requestId = c.req.header('cf-ray') ?? crypto.randomUUID();
  c.set('requestId', requestId);
  await next();
  c.header('x-request-id', requestId);
  c.header('cache-control', c.req.path.startsWith('/public/') ? 'public, max-age=60' : 'no-store');
});

app.onError((error, c) => {
  console.error(
    JSON.stringify({ event: 'api.unhandled_error', requestId: c.get('requestId'), message: error.message })
  );
  const body = apiErrorSchema.parse({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.', requestId: c.get('requestId') }
  });
  return c.json(body, 500);
});

function rowToNote(row: typeof notes.$inferSelect): Note {
  return noteSchema.parse({
    ...row,
    sourceUrl: row.sourceUrl ?? '',
    summary: row.summary ?? null,
    publishedAt: row.publishedAt ?? null
  });
}

async function insertNote(db: ReturnType<typeof drizzle>, input: unknown): Promise<{ note: Note; jobId: string }> {
  const parsed = createNoteInputSchema.parse(input);
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const slug = `${makeSlug(parsed.title)}-${id.slice(0, 8)}`;
  const record = {
    id,
    slug,
    title: parsed.title,
    body: parsed.body,
    sourceUrl: parsed.sourceUrl || null,
    summary: null,
    status: 'processing' as const,
    createdAt: now,
    updatedAt: now,
    publishedAt: null
  };
  await db.insert(notes).values(record);
  const jobId = crypto.randomUUID();
  await db.insert(jobs).values({
    id: jobId,
    type: 'note.summarize',
    entityId: id,
    status: 'queued',
    attempts: 0,
    error: null,
    createdAt: now,
    updatedAt: now
  });
  return { note: rowToNote(record), jobId };
}

app.get('/health', (c) => c.json({ ok: true, service: 'api', requestId: c.get('requestId') }));
app.get('/notes', async (c) => {
  const rows = await drizzle(c.env.DB).select().from(notes).orderBy(desc(notes.createdAt));
  return c.json(listNotesResponseSchema.parse(rows.map(rowToNote)));
});
app.get('/notes/:id', async (c) => {
  const row = await drizzle(c.env.DB)
    .select()
    .from(notes)
    .where(eq(notes.id, c.req.param('id')))
    .get();
  if (!row)
    return c.json(
      apiErrorSchema.parse({ error: { code: 'NOT_FOUND', message: 'Note not found.', requestId: c.get('requestId') } }),
      404
    );
  return c.json(getNoteResponseSchema.parse(rowToNote(row)));
});
app.post('/notes', zValidator('json', createNoteInputSchema), async (c) => {
  const { note, jobId } = await insertNote(drizzle(c.env.DB), c.req.valid('json'));
  await c.env.JOBS.send(queueMessageSchema.parse({ version: 1, type: 'note.summarize', jobId, noteId: note.id }));
  return c.json(noteSchema.parse(note), 201);
});
app.post('/sync', zValidator('json', syncBatchSchema), async (c) => {
  const db = drizzle(c.env.DB);
  const results: Array<{ operationId: string; note: Note; replayed: boolean }> = [];
  for (const operation of c.req.valid('json').operations) {
    const existing = await db
      .select()
      .from(syncOperations)
      .where(eq(syncOperations.operationId, operation.operationId))
      .get();
    if (existing) {
      results.push({
        operationId: operation.operationId,
        note: noteSchema.parse(JSON.parse(existing.resultJson)),
        replayed: true
      });
      continue;
    }
    const { note, jobId } = await insertNote(db, operation.payload);
    await db.insert(syncOperations).values({
      operationId: operation.operationId,
      resultJson: JSON.stringify(note),
      createdAt: new Date().toISOString()
    });
    await c.env.JOBS.send(queueMessageSchema.parse({ version: 1, type: 'note.summarize', jobId, noteId: note.id }));
    results.push({ operationId: operation.operationId, note, replayed: false });
  }
  return c.json(syncBatchResponseSchema.parse({ results }));
});
app.post('/notes/:id/publish', async (c) => {
  const now = new Date().toISOString();
  await drizzle(c.env.DB)
    .update(notes)
    .set({ status: 'published', publishedAt: now, updatedAt: now })
    .where(eq(notes.id, c.req.param('id')));
  return c.json(publishNoteResponseSchema.parse({ ok: true }));
});
app.put('/notes/:id/attachment', async (c) => {
  const contentTypeResult = attachmentContentTypeSchema.safeParse((c.req.header('content-type') ?? '').split(';')[0]);
  if (!contentTypeResult.success)
    return c.json(
      apiErrorSchema.parse({
        error: { code: 'BAD_REQUEST', message: 'Unsupported attachment type.', requestId: c.get('requestId') }
      }),
      400
    );
  const contentLength = Number(c.req.header('content-length') ?? 0);
  if (contentLength > MAX_ATTACHMENT_BYTES)
    return c.json(
      apiErrorSchema.parse({
        error: { code: 'BAD_REQUEST', message: 'Attachment exceeds the 10 MB limit.', requestId: c.get('requestId') }
      }),
      413
    );
  const bytes = await c.req.arrayBuffer();
  if (bytes.byteLength > MAX_ATTACHMENT_BYTES)
    return c.json(
      apiErrorSchema.parse({
        error: { code: 'BAD_REQUEST', message: 'Attachment exceeds the 10 MB limit.', requestId: c.get('requestId') }
      }),
      413
    );
  const key = `notes/${c.req.param('id')}/${crypto.randomUUID()}`;
  await c.env.ATTACHMENTS.put(key, bytes, { httpMetadata: { contentType: contentTypeResult.data } });
  return c.json(
    attachmentUploadResponseSchema.parse({ key, contentType: contentTypeResult.data, size: bytes.byteLength }),
    201
  );
});
app.get('/public/notes/:slug', async (c) => {
  const row = await drizzle(c.env.DB)
    .select()
    .from(notes)
    .where(eq(notes.slug, c.req.param('slug')))
    .get();
  if (!row || row.status !== 'published')
    return c.json(
      apiErrorSchema.parse({ error: { code: 'NOT_FOUND', message: 'Note not found.', requestId: c.get('requestId') } }),
      404
    );
  const origin = c.env.PUBLIC_ORIGIN || new URL(c.req.url).origin;
  return publicRepresentation(rowToNote(row), origin, c.req.header('accept') || 'application/json');
});

export default app;
