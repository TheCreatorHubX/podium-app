import { Chess, type Square } from 'chess.js'

export type { Square }
export type Color = 'w' | 'b'

export interface Placed { id: string; color: Color; type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k'; sq: string }

export const FILES = 'abcdefgh'

/** Read the piece placement of a FEN. Works for teaching diagrams too (pawns only, no kings). */
export function placement(fen: string): Placed[] {
  const rows = fen.split(' ')[0].split('/')
  const out: Placed[] = []
  rows.forEach((row, r) => {
    let f = 0
    for (const ch of row) {
      if (/\d/.test(ch)) { f += Number(ch); continue }
      const color: Color = ch === ch.toUpperCase() ? 'w' : 'b'
      const sq = `${FILES[f]}${8 - r}`
      out.push({ id: `${ch}${sq}`, color, type: ch.toLowerCase() as Placed['type'], sq })
      f++
    }
  })
  return out
}

export function turnOf(fen: string): Color {
  return (fen.split(' ')[1] as Color) ?? 'w'
}

/** "1.e4 c6 2.d4 d5" (or "e4 c6 d4 d5") to a list of SAN moves. */
export function sanList(line: string): string[] {
  return line
    .replace(/\d+\.(\.\.)?/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean)
}

/** Play a line from a start position and return the resulting FEN. Throws on an illegal move. */
export function fenAfter(line: string, start?: string): string {
  const c = start ? new Chess(start) : new Chess()
  for (const san of sanList(line)) c.move(san)
  return c.fen()
}

export function strip(san: string): string {
  return san.replace(/[+#!?]/g, '')
}

export function squareXY(sq: string, flip: boolean): [number, number] {
  const f = FILES.indexOf(sq[0])
  const r = Number(sq[1]) - 1
  return flip ? [7 - f, r] : [f, 7 - r]
}

export function isLight(sq: string): boolean {
  const f = FILES.indexOf(sq[0])
  const r = Number(sq[1]) - 1
  return (f + r) % 2 === 1
}

export { Chess }

import type { Pos } from '../content/types'
import type { Arrow, Highlight, Tone } from './Board'

const posCache = new Map<string, string>()
export function fenOf(pos: Pos): string {
  if (pos.fen) return pos.fen.split(' ').length === 1 ? `${pos.fen} w - - 0 1` : pos.fen
  const key = pos.line ?? ''
  if (!posCache.has(key)) posCache.set(key, fenAfter(key))
  return posCache.get(key)!
}

export function marksOf(pos?: Pos): Highlight[] {
  if (!pos?.marks) return []
  return pos.marks.split(/\s+/).filter(Boolean).map((t) => {
    const [sq, tone] = t.split(':')
    return { sq, tone: (tone as Tone) || 'key' }
  })
}

export function arrowsOf(pos?: Pos): Arrow[] {
  if (!pos?.arrows) return []
  return pos.arrows.split(/\s+/).filter(Boolean).map((t) => {
    const [mv, tone] = t.split(':')
    return { from: mv.slice(0, 2), to: mv.slice(2, 4), tone: (tone as Tone) || 'key' }
  })
}
