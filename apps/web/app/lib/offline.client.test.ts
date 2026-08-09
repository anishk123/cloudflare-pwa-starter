import 'fake-indexeddb/auto';
import Dexie, { type EntityTable } from 'dexie';
import type { CreateNoteInput } from '@starter/contracts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushOutbox, queueNote } from './offline.client';

type PendingOperation = { operationId: string; kind: 'note.create'; payload: CreateNoteInput; createdAt: string };

// A second handle on the same database so tests can inspect and clear the
// outbox that the module under test writes to.
const testDb = new Dexie('evidence-notes') as Dexie & { outbox: EntityTable<PendingOperation, 'operationId'> };
testDb.version(1).stores({ outbox: 'operationId,createdAt' });

const payload = { title: 'Offline note', body: 'Body text for the summary.' };

beforeEach(async () => {
  await testDb.outbox.clear();
  vi.unstubAllGlobals();
});

describe('queueNote', () => {
  it('persists a note.create operation with a unique id', async () => {
    const operation = await queueNote(payload);

    expect(operation.kind).toBe('note.create');
    expect(operation.payload).toEqual(payload);
    expect(operation.operationId).toMatch(/^[0-9a-f-]{36}$/);
    expect(operation.createdAt).toBeTruthy();

    const stored = await testDb.outbox.toArray();
    expect(stored).toHaveLength(1);
    expect(stored[0].operationId).toBe(operation.operationId);
  });
});

describe('flushOutbox', () => {
  it('returns synced 0 and skips the network when the outbox is empty', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(flushOutbox()).resolves.toEqual({ synced: 0 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('posts pending operations to /api/sync, then clears the outbox', async () => {
    const first = await queueNote(payload);
    const second = await queueNote({ title: 'Second note', body: 'More text.' });
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ results: [] }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(flushOutbox()).resolves.toEqual({ synced: 2 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/sync');
    expect(init.method).toBe('POST');
    expect(init.headers['content-type']).toBe('application/json');
    const body = JSON.parse(init.body);
    expect(body.operations).toHaveLength(2);
    expect(body.operations.map((op: { operationId: string }) => op.operationId).sort()).toEqual(
      [first.operationId, second.operationId].sort()
    );

    await expect(testDb.outbox.toArray()).resolves.toEqual([]);
  });

  it('keeps pending operations and throws when the sync request fails', async () => {
    await queueNote(payload);
    const fetchMock = vi.fn().mockResolvedValue(new Response('boom', { status: 500 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(flushOutbox()).rejects.toThrow('Sync failed: 500');
    await expect(testDb.outbox.toArray()).resolves.toHaveLength(1);
  });
});
