/** A block of the book's own text, in reading order. Headings and paragraphs are kept exactly as written. */
export interface Block {
  /** 'h' heading, 'p' paragraph */
  k: 'h' | 'p'
  t: string
  /** heading level, 1 = biggest */
  l?: number
}

export interface Chapter {
  title: string
  /** first block index (inclusive) */
  start: number
  /** last block index (exclusive) */
  end: number
  words: number
}

/** What is kept on the device (IndexedDB): the full text. */
export interface BookText {
  id: string
  blocks: Block[]
}

export interface Extracted {
  title: string
  author: string
  blocks: Block[]
  chapters: Chapter[]
  words: number
  format: 'pdf' | 'epub' | 'docx' | 'pptx' | 'txt'
}

export type BookStatus = 'reading' | 'next' | 'done' | 'shelved'

export interface SittingRecord {
  day: string
  start: number
  end: number
  words: number
  seconds: number
  correct: number
  total: number
}

export interface Highlight {
  id: string
  block: number
  text: string
  note?: string
  at: number
}

export interface Takeaway {
  block: number
  text: string
  day: string
}

export interface TryThis {
  chapter: number
  text: string
  day: string
  /** null = not asked yet, true = tried it, false = skipped */
  done: boolean | null
}

export interface BookMeta {
  id: string
  title: string
  author: string
  format: Extracted['format']
  words: number
  blocks: number
  chapters: Chapter[]
  addedAt: number
  status: BookStatus
  /** Everything before this block has been read. */
  readUpTo: number
  sittings: SittingRecord[]
  highlights: Highlight[]
  takeaways: Takeaway[]
  tries: TryThis[]
  /** chapter indexes taught back in the Mirror */
  taught: number[]
  finishedAt?: number
}

/** A spaced-repetition card for the Daily Review. */
export interface ReviewCard {
  id: string
  bookId: string
  kind: 'highlight' | 'gap'
  /** the author's sentence */
  text: string
  /** the word that is blanked, if any */
  answer?: string
  options?: string[]
  due: string
  step: number
}

export interface ReadingState {
  introSeen: boolean
  /** minutes a day */
  pace: number
  books: BookMeta[]
  review: ReviewCard[]
  /** seconds read per day */
  secondsByDay: Record<string, number>
  /** words read per day */
  wordsByDay: Record<string, number>
  reviewedDay: string | null
  font: number
  serif: boolean
}

export const WPM = 230
export const PACES = [5, 10, 15, 20, 30]
