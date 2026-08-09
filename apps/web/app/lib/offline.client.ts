import Dexie, { type EntityTable } from 'dexie';
import type { CreateNoteInput } from '@starter/contracts';

type PendingOperation = { operationId: string; kind: 'note.create'; payload: CreateNoteInput; createdAt: string };
const db = new Dexie('evidence-notes') as Dexie & { outbox: EntityTable<PendingOperation, 'operationId'> };
db.version(1).stores({ outbox: 'operationId,createdAt' });

export async function queueNote(payload: CreateNoteInput) {
  const operation = {
    operationId: crypto.randomUUID(),
    kind: 'note.create' as const,
    payload,
    createdAt: new Date().toISOString()
  };
  await db.outbox.add(operation);
  return operation;
}
export async function flushOutbox() {
  const operations = await db.outbox.toArray();
  if (!operations.length) return { synced: 0 };
  const response = await fetch('/api/sync', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ operations })
  });
  if (!response.ok) throw new Error(`Sync failed: ${response.status}`);
  await db.outbox.bulkDelete(operations.map((item) => item.operationId));
  return { synced: operations.length };
}
