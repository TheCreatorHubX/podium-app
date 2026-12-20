import { useEffect, useMemo, useState } from 'react'
import { loadText } from './storage'
import { prepare, type Prep } from './plan'
import { bookIndex, type BookIndex } from './recall'
import type { Block } from './types'

export interface LoadedBook { blocks: Block[]; prep: Prep; index: BookIndex }

const memo = new Map<string, LoadedBook>()

/** Loads a book's text from this device. `missing` means the text is not on this device (e.g. a new phone). */
export function useBookText(id: string | undefined) {
  const [state, setState] = useState<{ id?: string; book: LoadedBook | null; missing: boolean }>({ book: id ? memo.get(id) ?? null : null, missing: false, id })
  useEffect(() => {
    if (!id) return
    if (memo.has(id)) { setState({ id, book: memo.get(id)!, missing: false }); return }
    let live = true
    void loadText(id).then((blocks) => {
      if (!live) return
      if (!blocks) { setState({ id, book: null, missing: true }); return }
      const b = { blocks, prep: prepare(blocks), index: bookIndex(blocks) }
      memo.set(id, b)
      setState({ id, book: b, missing: false })
    })
    return () => { live = false }
  }, [id])
  return useMemo(() => (state.id === id ? state : { id, book: null, missing: false }), [state, id])
}

export function forgetBook(id: string) { memo.delete(id) }
