// The video being edited, kept on this device so a locked screen or a closed tab never loses the work.
import type { Word } from './brain'
import type { Drop } from './cut'
import type { FirstLook, Plan, Settings } from './direct'
import type { Layout } from './scene'

export type Step = 'questions' | 'cut' | 'plan' | 'opening' | 'final' | 'done'
export interface Project {
  name: string; step: Step
  heard: Word[]; look: FirstLook; answers: string[]; extra: string; drops: Drop[]
  plan?: Plan
  /** The code of each scene, by its place in the plan. Empty until it is drawn. */
  scenes: string[]
  /** Changes the person asked for that are not drawn yet. */
  todo: Record<number, string>
  settings: Settings; layout?: Layout & { headTop: number }
  reply?: string
}
type Kept = { project: Project; file: Blob; sound: Float32Array; preview: Blob }

let opened: Promise<IDBDatabase> | undefined
const db = () => opened ??= new Promise((ok, no) => {
  const r = indexedDB.open('podium-video', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('now')
  r.onsuccess = () => ok(r.result)
  r.onerror = () => no(r.error)
})
const run = async <T>(mode: IDBTransactionMode, go: (s: IDBObjectStore) => IDBRequest<T>) => {
  const tx = (await db()).transaction('now', mode)
  return new Promise<T>((ok, no) => {
    const r = go(tx.objectStore('now'))
    tx.oncomplete = () => ok(r.result)
    tx.onerror = tx.onabort = () => no(tx.error)
  })
}
/** Saving is a safety net: if the phone is full or private browsing blocks it, the edit still goes on. */
export const keep = <K extends keyof Kept>(k: K, v: Kept[K]) => run('readwrite', (s) => s.put(v, k)).then(() => true, () => false)
export const kept = <K extends keyof Kept>(k: K): Promise<Kept[K] | undefined> => run('readonly', (s) => s.get(k)).catch(() => undefined)
export const forget = () => run('readwrite', (s) => s.clear()).catch(() => undefined)
