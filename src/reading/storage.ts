// The book's full text lives only on this device, in IndexedDB (localStorage is too small for books).
import type { Block, BookText } from './types'

const DB = 'podium-reading'
const STORE = 'books'
let dbp: Promise<IDBDatabase> | null = null

function db(): Promise<IDBDatabase> {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => { r.result.createObjectStore(STORE, { keyPath: 'id' }) }
    r.onsuccess = () => res(r.result)
    r.onerror = () => { dbp = null; rej(r.error) }
  })
  return dbp
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then((d) => new Promise<T>((res, rej) => {
    const tx = d.transaction(STORE, mode)
    const req = fn(tx.objectStore(STORE))
    req.onsuccess = () => res(req.result)
    req.onerror = () => rej(req.error)
  }))
}

const cache = new Map<string, Block[]>()

export async function saveText(id: string, blocks: Block[]) {
  cache.set(id, blocks)
  await run('readwrite', (s) => s.put({ id, blocks } satisfies BookText))
  // ask the browser not to clear our books when space is tight
  void navigator.storage?.persist?.().catch(() => undefined)
}

export async function loadText(id: string): Promise<Block[] | null> {
  if (cache.has(id)) return cache.get(id)!
  try {
    const row = await run<BookText | undefined>('readonly', (s) => s.get(id) as IDBRequest<BookText | undefined>)
    if (row) cache.set(id, row.blocks)
    return row?.blocks ?? null
  } catch { return null }
}

export async function deleteText(id: string) {
  cache.delete(id)
  try { await run('readwrite', (s) => s.delete(id)) } catch { /* already gone */ }
}
