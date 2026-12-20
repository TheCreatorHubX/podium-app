import { act1, ACT_TITLES } from './act1'
import { act2 } from './act2'
import { act3 } from './act3'
import { act4 } from './act4'
import { act5 } from './act5'
import { act6 } from './act6'
import { act7 } from './act7'
import { act8 } from './act8'
import type { Act, Lesson, Scene } from './types'
import { CHESS_FAMILIES } from '../chess/course'

export const ACTS: Act[] = [act1, act2, act3, act4, act5, act6, act7, act8]
export { ACT_TITLES }

export function findLesson(id: string): { act: Act; scene: Scene; lesson: Lesson } | null {
  for (const act of [...ACTS, ...CHESS_FAMILIES]) for (const scene of act.scenes) for (const lesson of scene.lessons) if (lesson.id === id) return { act, scene, lesson }
  return null
}

export const rehearsalKey = (actId: string) => `Rehearsal (${actId})`

export const isChessLesson = (id: string) => /^c\d/.test(id)
