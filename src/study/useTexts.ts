import { useEffect, useState } from 'react'
import { loadText } from '../reading/storage'
import { bookIndex, type BookIndex } from '../reading/recall'
import type { Block } from '../reading/types'

export interface LoadedText { blocks: Block[]; index: BookIndex }

/** Loads several materials' text from this device. Missing ones are left out. */
export function useTexts(ids: string[]) {
  const key = ids.join(',')
  const [out, setOut] = useState<{ key: string; texts: Map<string, LoadedText> } | null>(null)
  useEffect(() => {
    let live = true
    void Promise.all(ids.map(async (id) => [id, await loadText(id)] as const)).then((rows) => {
      if (!live) return
      const texts = new Map<string, LoadedText>()
      for (const [id, blocks] of rows) if (blocks) texts.set(id, { blocks, index: bookIndex(blocks) })
      setOut({ key, texts })
    })
    return () => { live = false }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return out?.key === key ? out.texts : null
}
