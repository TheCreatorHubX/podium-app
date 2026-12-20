// What the Reading Room shares with the Podium account: progress only, never the book's words.
import type { PodiumState } from '../lib/store'
import { initialReading } from '../lib/store'
import type { BookMeta, ReadingState } from './types'

/** The copy of the state that goes to Supabase: titles, counts and progress; no chapters, highlights or notes. */
export function stateForCloud(s: PodiumState): PodiumState {
  const r = s.reading
  if (!r) return s
  return {
    ...s,
    reading: {
      ...r,
      review: [],
      books: r.books.map((b) => ({
        ...b,
        chapters: [],
        highlights: b.highlights.map((h) => ({ ...h, text: '', note: undefined })),
        takeaways: b.takeaways.map((t) => ({ ...t, text: '' })),
        tries: b.tries.map((t) => ({ ...t, text: '' })),
      })),
    },
  }
}

/** Signing in brings the cloud copy back; keep this device's book details where we have them. */
export function mergeReading(local: ReadingState | undefined, cloud: Partial<ReadingState> | undefined): ReadingState {
  const base: ReadingState = { ...initialReading, ...(cloud ?? {}) }
  const mine = new Map((local?.books ?? []).map((b) => [b.id, b]))
  const books: BookMeta[] = (base.books ?? []).map((b) => {
    const l = mine.get(b.id)
    if (!l) return b
    return { ...b, chapters: l.chapters, highlights: l.highlights, takeaways: l.takeaways, tries: l.tries,
      readUpTo: Math.max(l.readUpTo, b.readUpTo), sittings: l.sittings.length >= b.sittings.length ? l.sittings : b.sittings }
  })
  for (const l of local?.books ?? []) if (!books.some((b) => b.id === l.id)) books.push(l)
  return { ...base, books, review: local?.review?.length ? local.review : base.review }
}
