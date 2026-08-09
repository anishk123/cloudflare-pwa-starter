import { z } from 'zod';

export const idSchema = z.string().min(1).max(128).meta({
  id: 'id',
  title: 'Identifier',
  description: 'A stable application identifier.'
});

export const isoDateTimeSchema = z.iso.datetime({ offset: true }).meta({
  id: 'iso_date_time',
  title: 'ISO 8601 date-time',
  examples: ['2026-08-06T19:00:00.000Z']
});

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .min(1)
  .max(160)
  .meta({
    id: 'slug',
    title: 'URL slug',
    examples: ['evidence-backed-note']
  });

export const requestIdSchema = z.string().min(8).max(128).meta({
  id: 'request_id',
  title: 'Request correlation identifier'
});

export const paginationSchema = z
  .object({
    cursor: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(100).default(25)
  })
  .meta({ id: 'pagination', title: 'Cursor pagination input' });
