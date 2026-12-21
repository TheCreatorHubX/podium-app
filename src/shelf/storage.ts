// The lesson files themselves live only on this device, in IndexedDB, with whatever each lesson saves for
// itself (its own localStorage, kept per lesson).
const DB = 'podium-lessons'
const FILES = 'files'
const SAVES = 'saves'
let dbp: Promise<IDBDatabase> | null = null

function db(): Promise<IDBDatabase> {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => {
      r.result.createObjectStore(FILES, { keyPath: 'id' })
      r.result.createObjectStore(SAVES, { keyPath: 'id' })
    }
    r.onsuccess = () => res(r.result)
    r.onerror = () => { dbp = null; rej(r.error) }
  })
  return dbp
}

function run<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then((d) => new Promise<T>((res, rej) => {
    const tx = d.transaction(store, mode)
    const req = fn(tx.objectStore(store))
    req.onsuccess = () => res(req.result)
    req.onerror = () => rej(req.error)
  }))
}

export async function saveHtml(id: string, html: string) {
  await run(FILES, 'readwrite', (s) => s.put({ id, html }))
  void navigator.storage?.persist?.().catch(() => undefined)
}

export async function loadHtml(id: string): Promise<string | null> {
  try {
    const row = await run<{ id: string; html: string } | undefined>(FILES, 'readonly', (s) => s.get(id) as IDBRequest<{ id: string; html: string } | undefined>)
    return row?.html ?? null
  } catch { return null }
}

export async function loadSaves(id: string): Promise<Record<string, string>> {
  try {
    const row = await run<{ id: string; kv: Record<string, string> } | undefined>(SAVES, 'readonly', (s) => s.get(id) as IDBRequest<{ id: string; kv: Record<string, string> } | undefined>)
    return row?.kv ?? {}
  } catch { return {} }
}

export async function storeSaves(id: string, kv: Record<string, string>) {
  try { await run(SAVES, 'readwrite', (s) => s.put({ id, kv })) } catch { /* out of space: the lesson still works this time */ }
}

export async function deleteLesson(id: string) {
  try { await run(FILES, 'readwrite', (s) => s.delete(id)) } catch { /* gone */ }
  try { await run(SAVES, 'readwrite', (s) => s.delete(id)) } catch { /* gone */ }
}
