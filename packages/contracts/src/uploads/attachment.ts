import { z } from 'zod';

export const attachmentContentTypeSchema = z.enum([
  'text/plain',
  'text/markdown',
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp'
]);

export const attachmentUploadResponseSchema = z
  .object({
    key: z.string().min(1),
    contentType: attachmentContentTypeSchema,
    size: z.number().int().nonnegative()
  })
  .strict()
  .meta({ id: 'attachment_upload_response', title: 'Attachment upload response' });

export type AttachmentUploadResponse = z.infer<typeof attachmentUploadResponseSchema>;
