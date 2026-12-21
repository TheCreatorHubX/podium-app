// The Study Desk: academic reading. Courses hold course materials (PDF, slides, Word); each day there is a
// Study Block sized to the exam date, read actively (preview, read, blurt, check, quiz), then reviewed with
// spaced repetition. Like the Reading Room, the material's text stays on the phone.
import type { Chapter, Extracted, Highlight } from '../reading/types'

/** 1 shaky, 2 getting there, 3 solid. */
export type Confidence = 1 | 2 | 3

export interface BlockRecord {
  day: string
  start: number
  end: number
  words: number
  seconds: number
  /** key points recalled in the blurt check */
  recalled: number
  points: number
  correct: number
  total: number
}

export interface Material {
  id: string
  title: string
  format: Extracted['format']
  words: number
  blocks: number
  /** topics: the material's chapters, sections or groups of slides */
  chapters: Chapter[]
  addedAt: number
  /** Everything before this block has been studied. */
  readUpTo: number
  sessions: BlockRecord[]
  highlights: Highlight[]
  /** by topic (chapter index) */
  confidence: Record<number, Confidence>
}

export interface Course {
  id: string
  name: string
  /** course code, e.g. LAW 201 */
  code: string
  /** yyyy-mm-dd */
  examDate: string | null
  /** minutes a day when there is no exam date */
  minutes: number
  createdAt: number
  materials: Material[]
  /** practice test scores, newest last */
  tests: { day: string; correct: number; total: number }[]
}

/**
 * term: a definition found in the material (front = term, back = definition)
 * gap: a key sentence with its key word blanked (multiple choice)
 * own: a card the student wrote
 * point: a key point they missed when recalling
 */
export interface StudyCard {
  id: string
  courseId: string
  materialId?: string
  topic?: number
  kind: 'term' | 'gap' | 'own' | 'point'
  front: string
  back: string
  answer?: string
  options?: string[]
  due: string
  step: number
}

export interface StudyState {
  introSeen: boolean
  courses: Course[]
  cards: StudyCard[]
  secondsByDay: Record<string, number>
  /** the course last opened */
  current: string | null
}

export const initialStudy: StudyState = { introSeen: false, courses: [], cards: [], secondsByDay: {}, current: null }

/** Study reading is slower than reading a novel. */
export const STUDY_WPM = 150
export const STUDY_MINUTES = [15, 20, 30, 45, 60, 90]
