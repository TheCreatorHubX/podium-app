// Cuts a book into daily Sittings at natural breaks, from where the reader is now.
import { countWords } from './extract'
import type { Block, BookMeta, Chapter } from './types'
import { WPM } from './types'
import { addDays, dayKey } from '../lib/store'

export interface Sitting {
  start: number
  end: number
  words: number
  chapter: number
  /** true when this Sitting finishes its chapter */
  closesChapter: boolean
}

export const isSkipped = (c: Chapter) => c.words === 0
export const chapterOf = (chapters: Chapter[], block: number) => Math.max(0, chapters.findIndex((c) => block >= c.start && block < c.end))
export const targetWords = (pace: number) => pace * WPM

/** Where reading really starts: past any skipped chapter (contents, copyright). */
export function nextReadable(chapters: Chapter[], from: number): number {
  let pos = from
  for (const c of chapters) if (pos >= c.start && pos < c.end && isSkipped(c)) pos = c.end
  return pos
}

export interface Prep { words: number[]; heads: boolean[] }

/** Per-book numbers the planner needs, computed once when the text is loaded. */
export function prepare(blocks: Block[]): Prep {
  return { words: blocks.map((b) => countWords(b.t)), heads: blocks.map((b) => b.k === 'h') }
}

/** Upcoming Sittings for this book at this pace. */
export function planSittings(book: Pick<BookMeta, 'chapters' | 'readUpTo'>, prep: Prep, pace: number): Sitting[] {
  const blockWords = prep.words
  const target = targetWords(pace)
  const out: Sitting[] = []
  let pos = nextReadable(book.chapters, book.readUpTo)
  book.chapters.forEach((ch, ci) => {
    if (isSkipped(ch) || ch.end <= pos) return
    const from = Math.max(pos, ch.start)
    let remaining = 0
    for (let i = from; i < ch.end; i++) remaining += blockWords[i]
    const n = Math.max(1, Math.round(remaining / target))
    if (n === 1 || remaining <= target * 1.35) {
      out.push({ start: from, end: ch.end, words: remaining, chapter: ci, closesChapter: true })
    } else {
      // n even shares, each cut at the paragraph end nearest the share, preferring just before a heading
      const share = remaining / n
      let acc = 0
      let s = from
      let made = 0
      for (let i = from; i < ch.end && made < n - 1; i++) {
        acc += blockWords[i]
        const goal = share * (made + 1)
        const nextHeading = i + 1 < ch.end && prep.heads[i + 1]
        if (acc >= goal * (nextHeading ? 0.8 : 1)) {
          let w = 0; for (let j = s; j <= i; j++) w += blockWords[j]
          out.push({ start: s, end: i + 1, words: w, chapter: ci, closesChapter: false })
          s = i + 1; made++
        }
      }
      let w = 0; for (let j = s; j < ch.end; j++) w += blockWords[j]
      if (w > 0) out.push({ start: s, end: ch.end, words: w, chapter: ci, closesChapter: true })
    }
    pos = ch.end
  })
  // a very short chapter rides along with the next Sitting, so no day is only a page
  const merged: Sitting[] = []
  for (const s of out) {
    const prev = merged[merged.length - 1]
    if (prev && prev.closesChapter && prev.words < target * 0.4 && prev.words + s.words <= target * 1.4 && prev.end === s.start) {
      merged[merged.length - 1] = { ...s, start: prev.start, words: prev.words + s.words }
    } else merged.push(s)
  }
  // and a short last chapter rides with the one before it
  const n = merged.length
  if (n >= 2 && merged[n - 1].words < target * 0.4 && merged[n - 2].closesChapter && merged[n - 2].end === merged[n - 1].start && merged[n - 2].words + merged[n - 1].words <= target * 1.4) {
    merged.splice(n - 2, 2, { ...merged[n - 1], start: merged[n - 2].start, words: merged[n - 2].words + merged[n - 1].words })
  }
  return merged
}

export function wordsLeft(book: BookMeta, blockWords: number[]) { // prep.words
  let n = 0
  book.chapters.forEach((c) => { if (!isSkipped(c)) for (let i = Math.max(c.start, book.readUpTo); i < c.end; i++) n += blockWords[i] ?? 0 })
  return n
}

export function readableWords(book: BookMeta) {
  return book.chapters.reduce((n, c) => n + c.words, 0)
}

/** Words read so far, from chapter totals and the Sittings done (no text needed). */
export function wordsRead(book: BookMeta) {
  return book.sittings.reduce((n, s) => n + s.words, 0)
}

export function percent(book: BookMeta) {
  const total = readableWords(book)
  if (!total) return 0
  if (book.status === 'done') return 100
  return Math.min(99, Math.round((wordsRead(book) / total) * 100))
}

/** Expected finish date if one Sitting is read each day from today. */
export function finishDate(sittingsLeft: number, doneToday: boolean) {
  if (sittingsLeft <= 0) return dayKey()
  return addDays(dayKey(), sittingsLeft - (doneToday ? 0 : 1))
}

export const niceDate = (key: string) => new Date(key + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' })
export const minutesFor = (words: number) => Math.max(1, Math.round(words / WPM))

/** Book slots: one open book, a second after finishing one, a third after finishing three. */
export function openSlots(finished: number) { return finished >= 3 ? 3 : finished >= 1 ? 2 : 1 }
export const UP_NEXT_MAX = 2
