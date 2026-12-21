// Your Lessons: HTML lessons made elsewhere (Claude artifacts for a course or a book), added as files and
// opened inside the app exactly as they look on their own. The file stays on this phone (IndexedDB);
// only its title and reading time are kept in the app state.

export interface LessonSitting {
  day: string
  seconds: number
}

export interface LessonFile {
  id: string
  title: string
  /** the course or book this lesson belongs to; '' = no group */
  group: string
  fileName: string
  bytes: number
  addedAt: number
  lastOpenedAt: number | null
  /** total active reading seconds */
  seconds: number
  sittings: LessonSitting[]
  done: boolean
  /** parts the file loads from the internet that could not be saved for offline use */
  online: number
}

export interface ShelfState {
  files: LessonFile[]
  secondsByDay: Record<string, number>
  /** groups in the order they were made */
  groups: string[]
}

export const initialShelf: ShelfState = { files: [], secondsByDay: {}, groups: [] }

/** Active reading in one opening that lights the day's streak. */
export const COUNTS_AFTER = 120
/** XP for a lesson that counted. */
export const LESSON_XP = 15
