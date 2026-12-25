// Works out which parts of the recording stay, and where every word lands in the finished video.
import type { Word } from './brain'

export const SPEED = 1.1
/** A stretch of the recording that stays. `at` is where it starts in the finished video. */
export interface Piece { from: number; to: number; at: number }
/** A run of words to leave out, by position in the word list, both ends included. */
export interface Drop { first: number; last: number; why: string }
export interface Cut { pieces: Piece[]; words: Word[]; secs: number }

const LONG_PAUSE = 0.32
const STEP = 0.01

/** Loudness of the sound every hundredth of a second, used to cut in the quiet between words. */
export function loudness(sound: Float32Array, rate: number) {
  const n = Math.round(rate * STEP)
  return Float32Array.from({ length: Math.floor(sound.length / n) }, (_, i) => {
    let sum = 0
    for (let j = i * n; j < (i + 1) * n; j++) sum += sound[j] * sound[j]
    return Math.sqrt(sum / n)
  })
}

export function makeCut(heard: Word[], drops: Drop[], loud: Float32Array): Cut {
  const end = loud.length * STEP
  const gone = new Set(drops.flatMap((d) => Array.from({ length: Math.max(0, d.last - d.first + 1) }, (_, i) => d.first + i)))
  const quietest = (lo: number, hi: number) => {
    let best = Math.round(lo / STEP)
    for (let i = best; i <= hi / STEP && i < loud.length; i++) if (loud[i] < loud[best]) best = i
    return best * STEP
  }
  const spans: { from: number; to: number }[] = []
  let before = -2
  heard.forEach((w, i) => {
    if (gone.has(i)) return
    const last = spans.at(-1)
    if (last && before === i - 1 && w.from - heard[before].to < LONG_PAUSE) last.to = w.to
    else spans.push({ from: w.from, to: w.to })
    before = i
  })
  // Word times are a little rough, so each edge moves to the quietest moment near it, but never into a neighbour that was cut.
  for (const s of spans) {
    const prev = heard.filter((w) => w.to <= s.from + 0.02).at(-1)?.to ?? 0
    const next = heard.find((w) => w.from >= s.to - 0.02)?.from ?? end
    s.from = quietest(Math.max(0, s.from - 0.14, (prev + s.from) / 2), Math.max(0, s.from - 0.02))
    s.to = Math.min(end, quietest(s.to + 0.04, Math.min(end, s.to + 0.2, Math.max(s.to + 0.04, (s.to + next) / 2))))
  }
  const pieces: Piece[] = []
  let at = 0
  for (const s of spans) {
    const last = pieces.at(-1)
    if (last && s.from - last.to < 0.04) { at += Math.max(0, s.to - last.to) / SPEED; last.to = Math.max(last.to, s.to); continue }
    pieces.push({ ...s, at })
    at += (s.to - s.from) / SPEED
  }
  const place = (t: number, p: Piece) => p.at + (Math.min(p.to, Math.max(p.from, t)) - p.from) / SPEED
  const words = heard.flatMap((w, i) => {
    const p = gone.has(i) ? undefined : pieces.find((x) => (w.from + w.to) / 2 >= x.from && (w.from + w.to) / 2 <= x.to)
    return p ? [{ text: w.text, from: place(w.from, p), to: place(w.to, p) }] : []
  })
  return { pieces, words, secs: at }
}

/** The moment in the recording that shows at time t of the finished video. */
export function sourceTime(pieces: Piece[], t: number) {
  const p = pieces.findLast((x) => x.at <= t) ?? pieces[0]
  return Math.min(p.to - 0.001, p.from + (t - p.at) * SPEED)
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
