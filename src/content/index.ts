import { act1, ACT_TITLES } from './act1'
import { act2 } from './act2'
import { act3 } from './act3'
import { act4 } from './act4'
import type { Act, Lesson, Scene } from './types'

export const ACTS: Act[] = [act1, act2, act3, act4]
export { ACT_TITLES }

export function findLesson(id: string): { act: Act; scene: Scene; lesson: Lesson } | null {
  for (const act of ACTS) for (const scene of act.scenes) for (const lesson of scene.lessons) if (lesson.id === id) return { act, scene, lesson }
  return null
}

export const rehearsalKey = (actId: string) => `Rehearsal (${actId})`
