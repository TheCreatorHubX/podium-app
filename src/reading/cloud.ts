// What the Reading Room shares with the Podium account: progress only, never the book's words.
import type { PodiumState } from '../lib/store'
import { initialReading } from '../lib/store'
import type { BookMeta, ReadingState } from './types'
import { initialStudy, type StudyState } from '../study/types'

/** The copy of the state that goes to Supabase: titles, counts and progress; no chapters, highlights or notes. */
export function stateForCloud(s: PodiumState): PodiumState {
  const r = s.reading
  if (!r) return s
  const st = s.study ?? initialStudy
  return {
    ...s,
    // courses and progress only: no topics, highlights or cards (they hold the material's words)
    study: { ...st, cards: [], courses: st.courses.map((c) => ({ ...c, materials: c.materials.map((m) => ({ ...m, chapters: [], highlights: [] })) })) },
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

/** Study Desk after signing in: this device's copy wins where it has the course, the cloud fills in the rest. */
export function mergeStudy(local: StudyState | undefined, cloud: Partial<StudyState> | undefined): StudyState {
  const base: StudyState = { ...initialStudy, ...(cloud ?? {}) }
  const mine = new Map((local?.courses ?? []).map((c) => [c.id, c]))
  const courses = (base.courses ?? []).map((c) => mine.get(c.id) ?? c)
  for (const l of local?.courses ?? []) if (!courses.some((c) => c.id === l.id)) courses.push(l)
  return { ...base, courses, cards: local?.cards?.length ? local.cards : base.cards, current: local?.current ?? base.current }
}
