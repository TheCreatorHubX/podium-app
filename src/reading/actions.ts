// State changes for the Reading Room. Pure functions: (state) => new state.
import { dayKey, type PodiumState } from '../lib/store'
import { openSlots, UP_NEXT_MAX, isSkipped } from './plan'
import type { BookMeta, BookStatus, Extracted, ReadingState, ReviewCard } from './types'

export const finishedCount = (r: ReadingState) => r.books.filter((b) => b.status === 'done').length
export const reading = (r: ReadingState) => r.books.filter((b) => b.status === 'reading')
export const upNext = (r: ReadingState) => r.books.filter((b) => b.status === 'next')

/** Where a new book goes: an open slot if there is one, else Up Next, else nowhere. */
export function placeFor(r: ReadingState): BookStatus | null {
  if (reading(r).length < openSlots(finishedCount(r))) return 'reading'
  if (upNext(r).length < UP_NEXT_MAX) return 'next'
  return null
}

const withReading = (s: PodiumState, fn: (r: ReadingState) => ReadingState): PodiumState => ({ ...s, reading: fn(s.reading) })

export function addBook(s: PodiumState, id: string, x: Extracted, status: BookStatus): PodiumState {
  const book: BookMeta = {
    id, title: x.title, author: x.author, format: x.format, words: x.words, blocks: x.blocks.length,
    chapters: x.chapters, addedAt: Date.now(), status, readUpTo: 0,
    sittings: [], highlights: [], takeaways: [], tries: [], taught: [],
  }
  return withReading(s, (r) => ({ ...r, introSeen: true, books: [...r.books, book] }))
}

export function patchBook(s: PodiumState, id: string, fn: (b: BookMeta) => BookMeta): PodiumState {
  return withReading(s, (r) => ({ ...r, books: r.books.map((b) => (b.id === id ? fn(b) : b)) }))
}

/** Move the first Up Next book into any open slot. */
export function promote(r: ReadingState): ReadingState {
  let books = r.books
  const slots = openSlots(books.filter((b) => b.status === 'done').length)
  while (books.filter((b) => b.status === 'reading').length < slots) {
    const nx = books.find((b) => b.status === 'next')
    if (!nx) break
    books = books.map((b) => (b.id === nx.id ? { ...b, status: 'reading' as const } : b))
  }
  return { ...r, books }
}

export function isFinished(b: BookMeta) {
  const last = [...b.chapters].reverse().find((c) => !isSkipped(c))
  return !!last && b.readUpTo >= last.end
}

export function setStatus(s: PodiumState, id: string, status: BookStatus): PodiumState {
  return withReading(s, (r) => promote({ ...r, books: r.books.map((b) => (b.id === id ? { ...b, status, ...(status === 'done' ? { finishedAt: Date.now() } : {}) } : b)) }))
}

export function removeBook(s: PodiumState, id: string): PodiumState {
  return withReading(s, (r) => promote({ ...r, books: r.books.filter((b) => b.id !== id), review: r.review.filter((c) => c.bookId !== id) }))
}

export function addSeconds(s: PodiumState, secs: number): PodiumState {
  const d = dayKey()
  return withReading(s, (r) => ({ ...r, secondsByDay: { ...r.secondsByDay, [d]: (r.secondsByDay[d] ?? 0) + secs } }))
}

export function addCards(r: ReadingState, cards: ReviewCard[]): ReadingState {
  const have = new Set(r.review.map((c) => c.id))
  return { ...r, review: [...r.review, ...cards.filter((c) => !have.has(c.id))] }
}

export const dueCards = (r: ReadingState) => {
  const today = dayKey()
  const live = new Set(r.books.filter((b) => b.status !== 'shelved').map((b) => b.id))
  return r.review.filter((c) => c.due <= today && live.has(c.bookId))
}

/** Reading days (any Sitting) in the last n days, oldest first. */
export function readingDays(r: ReadingState) {
  const days = new Set<string>()
  r.books.forEach((b) => b.sittings.forEach((x) => days.add(x.day)))
  return days
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
