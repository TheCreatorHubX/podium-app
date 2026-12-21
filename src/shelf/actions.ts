// State changes for Your Lessons. Pure functions: (state) => new state.
import { dayKey, type PodiumState } from '../lib/store'
import { initialShelf, type LessonFile, type ShelfState } from './types'

const withShelf = (s: PodiumState, fn: (r: ShelfState) => ShelfState): PodiumState => ({ ...s, shelf: fn(s.shelf ?? initialShelf) })

export function addLessons(s: PodiumState, files: LessonFile[]): PodiumState {
  return withShelf(s, (r) => {
    const groups = [...r.groups]
    for (const f of files) if (f.group && !groups.includes(f.group)) groups.push(f.group)
    return { ...r, files: [...r.files, ...files], groups }
  })
}

export function patchLesson(s: PodiumState, id: string, fn: (f: LessonFile) => LessonFile): PodiumState {
  return withShelf(s, (r) => {
    const files = r.files.map((f) => (f.id === id ? fn(f) : f))
    const groups = r.groups.filter((g) => files.some((f) => f.group === g))
    for (const f of files) if (f.group && !groups.includes(f.group)) groups.push(f.group)
    return { ...r, files, groups }
  })
}

export function removeLesson(s: PodiumState, id: string): PodiumState {
  return withShelf(s, (r) => {
    const files = r.files.filter((f) => f.id !== id)
    return { ...r, files, groups: r.groups.filter((g) => files.some((f) => f.group === g)) }
  })
}

/** Add reading seconds to a lesson and to today. Once a lesson has counted today it has a sitting for today. */
/** `session` is this opening's reading so far, used as the new sitting's length when it first counts. */
export function addLessonSeconds(s: PodiumState, id: string, secs: number, counted: boolean, session = secs): PodiumState {
  const d = dayKey()
  const n = withShelf(s, (r) => ({ ...r, secondsByDay: { ...r.secondsByDay, [d]: (r.secondsByDay[d] ?? 0) + secs } }))
  return patchLesson(n, id, (f) => {
    const sittings = [...f.sittings]
    const i = sittings.findIndex((x) => x.day === d)
    if (i >= 0) sittings[i] = { ...sittings[i], seconds: sittings[i].seconds + secs }
    else if (counted) sittings.push({ day: d, seconds: Math.max(secs, session) })
    return { ...f, seconds: f.seconds + secs, sittings }
  })
}

/** Lessons that counted today. */
export const lessonSittingsOn = (r: ShelfState | undefined, day: string) => (r?.files ?? []).reduce((n, f) => n + f.sittings.filter((x) => x.day === day).length, 0)

export const lessonDays = (r: ShelfState | undefined) => new Set((r?.files ?? []).flatMap((f) => f.sittings.map((x) => x.day)))

/** Lessons for the Supabase copy: titles and time only. */
export function mergeShelf(local: ShelfState | undefined, cloud: Partial<ShelfState> | undefined): ShelfState {
  const base: ShelfState = { ...initialShelf, ...(cloud ?? {}) }
  const mine = new Map((local?.files ?? []).map((f) => [f.id, f]))
  const files = (base.files ?? []).map((f) => mine.get(f.id) ?? f)
  for (const l of local?.files ?? []) if (!files.some((f) => f.id === l.id)) files.push(l)
  const groups = [...new Set([...(base.groups ?? []), ...(local?.groups ?? [])])]
  const secondsByDay = { ...(base.secondsByDay ?? {}) }
  for (const [d, v] of Object.entries(local?.secondsByDay ?? {})) secondsByDay[d] = Math.max(v, secondsByDay[d] ?? 0)
  return { files, groups, secondsByDay }
}
