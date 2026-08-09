import { drizzle } from 'drizzle-orm/d1';
import { eq } from 'drizzle-orm';
import { queueMessageSchema, summarizeNoteOutputSchema } from '@starter/contracts';
import { jobs, notes } from '@starter/database';
import { summarize } from './summarize';

type Env = { DB: D1Database; ATTACHMENTS: R2Bucket };

export default {
  async queue(batch: MessageBatch, env: Env): Promise<void> {
    const db = drizzle(env.DB);
    for (const message of batch.messages) {
      try {
        const job = queueMessageSchema.parse(message.body);
        const now = new Date().toISOString();
        await db.update(jobs).set({ status: 'running', updatedAt: now }).where(eq(jobs.id, job.jobId));
        const note = await db.select().from(notes).where(eq(notes.id, job.noteId)).get();
        if (!note) throw new Error(`Note ${job.noteId} not found`);
        const result = summarizeNoteOutputSchema.parse({ summary: summarize(note.body), confidence: 1, warnings: [] });
        const summary = result.summary;
        await env.ATTACHMENTS.put(`summaries/${note.id}.txt`, summary, {
          httpMetadata: { contentType: 'text/plain; charset=utf-8' }
        });
        await db.update(notes).set({ summary, status: 'ready', updatedAt: now }).where(eq(notes.id, note.id));
        await db.update(jobs).set({ status: 'completed', updatedAt: now, error: null }).where(eq(jobs.id, job.jobId));
        message.ack();
      } catch (error) {
        console.error('Queue processing failed', error);
        message.retry();
      }
    }
  }
} satisfies ExportedHandler<Env>;
