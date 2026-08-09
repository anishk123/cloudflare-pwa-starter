import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const notes = sqliteTable('notes', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  sourceUrl: text('source_url'),
  summary: text('summary'),
  status: text('status', { enum: ['draft', 'processing', 'ready', 'published'] })
    .notNull()
    .default('draft'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  publishedAt: text('published_at')
});

export const syncOperations = sqliteTable('sync_operations', {
  operationId: text('operation_id').primaryKey(),
  resultJson: text('result_json').notNull(),
  createdAt: text('created_at').notNull()
});

export const jobs = sqliteTable('jobs', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  entityId: text('entity_id').notNull(),
  status: text('status', { enum: ['queued', 'running', 'completed', 'failed'] }).notNull(),
  attempts: integer('attempts').notNull().default(0),
  error: text('error'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});
