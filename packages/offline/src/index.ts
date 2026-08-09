import type { SyncOperation } from '@starter/contracts';

export type OutboxRecord = SyncOperation & { createdAt: string; attempts: number };

export function nextBackoffMs(attempt: number): number {
  return Math.min(30_000, 500 * 2 ** Math.max(0, attempt));
}
