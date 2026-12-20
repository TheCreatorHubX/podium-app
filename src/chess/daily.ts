import type { Exercise } from '../content/types'
import { CHESS_FAMILIES } from './course'

type MoveEx = Extract<Exercise, { type: 'c-move' }>

const POOL: { ex: MoveEx; structure: string }[] = CHESS_FAMILIES.flatMap((f) =>
  f.scenes.flatMap((s) => s.lessons.flatMap((l) => l.exercises.filter((e): e is MoveEx => e.type === 'c-move').map((ex) => ({ ex, structure: s.title })))),
)

/** The same puzzle for everyone on a given day. */
export function dailyPuzzle(day: string) {
  if (!POOL.length) return null
  let h = 0
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return POOL[h % POOL.length]
}

export const SPOTTER_POOL = CHESS_FAMILIES.filter((f) => f.number > 0).flatMap((f) => f.scenes.map((s) => ({ id: s.id, title: s.title, skeleton: s.skeleton ?? '', family: f.title })))
