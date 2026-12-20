// Finished games against Ayọ̀, kept on this device, plus the move-by-move review.
import { Chess, type Color } from './engine'
import { analyse, score, type Line } from './stockfish'

export interface MoveReview {
  ply: number
  /** Score for the player, in centipawns, before and after the move (clamped). */
  before: number
  after: number
  loss: number
  grade: GradeId
  best: string // uci
  bestSan: string
}
export interface GameRecord {
  id: string
  at: number
  mode: 'solo' | 'guided' | 'wheels'
  level: number
  color: Color
  result: 'won' | 'lost' | 'drawn'
  why: string
  moves: string[]
  structure?: string
  /** Rating change from this game, if it was rated. */
  elo?: { before: number; change: number }
  review?: { moves: MoveReview[]; accuracy: number; evals: number[] }
}

const KEY = 'podium:games'
const MAX = 40

export function listGames(): GameRecord[] {
  try { const g = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(g) ? g : [] } catch { return [] }
}
export function getGame(id: string): GameRecord | undefined { return listGames().find((g) => g.id === id) }
export function saveGame(g: GameRecord) {
  const rest = listGames().filter((x) => x.id !== g.id)
  localStorage.setItem(KEY, JSON.stringify([g, ...rest].slice(0, MAX)))
}

export type GradeId = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder'
export const GRADES: { id: GradeId; max: number; label: string; tone: string }[] = [
  { id: 'best', max: 15, label: 'Best move', tone: '#2EC4B6' },
  { id: 'good', max: 50, label: 'Good move', tone: '#2EC4B6' },
  { id: 'inaccuracy', max: 120, label: 'Inaccuracy', tone: '#FBB000' },
  { id: 'mistake', max: 280, label: 'Mistake', tone: '#ff9f5a' },
  { id: 'blunder', max: Infinity, label: 'Blunder', tone: '#ff8a8c' },
]
export const gradeOf = (loss: number) => GRADES.find((g) => loss <= g.max)!

export const clampScore = (l: Line) => Math.max(-2000, Math.min(2000, score(l)))
export const winChance = (cp: number) => 1 / (1 + Math.exp(-0.00368 * cp))

const NAMES: Record<string, string> = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' }
/** A move in plain words: "Knight to e5", "Bishop takes on f7", "Castle kingside". */
export function words(fen: string, uci: string): string {
  const c = new Chess(fen)
  let m
  try { m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] ?? 'q' }) } catch { return uci }
  if (m.san.startsWith('O-O-O')) return 'Castle queenside'
  if (m.san.startsWith('O-O')) return 'Castle kingside'
  let s = `${NAMES[m.piece]} ${m.captured ? 'takes on' : 'to'} ${m.to}`
  if (m.promotion) s += `, becomes a ${NAMES[m.promotion].toLowerCase()}`
  if (m.san.includes('#')) s += ', checkmate'
  else if (m.san.includes('+')) s += ', check'
  return s
}

/** Every position of a game, from the start. fens[i] is the position before move i. */
export function positions(moves: string[]): { fens: string[]; uci: string[] } {
  const c = new Chess()
  const fens = [c.fen()]
  const uci: string[] = []
  for (const m of moves) { const r = c.move(m); uci.push(r.from + r.to + (r.promotion ?? '')); fens.push(c.fen()) }
  return { fens, uci }
}

/**
 * Ask the engine about every position once, then grade the player's moves.
 * evals[i] is the score for White at position i (for the graph).
 */
export async function reviewGame(g: GameRecord, onProgress: (done: number, total: number) => void): Promise<NonNullable<GameRecord['review']>> {
  const { fens, uci } = positions(g.moves)
  const best: Line[] = []
  for (let i = 0; i < fens.length; i++) {
    const c = new Chess(fens[i])
    if (c.isGameOver()) {
      const mated = c.isCheckmate()
      best.push({ uci: '', cp: mated ? -2000 : 0, mate: null, pv: [] })
    } else {
      const lines = await analyse(fens[i], { depth: 12, multipv: 1, movetime: 350 })
      best.push(lines[0] ?? { uci: '', cp: 0, mate: null, pv: [] })
    }
    onProgress(i + 1, fens.length)
  }
  // score from the side to move at i → score for White
  const forWhite = best.map((l, i) => (fens[i].split(' ')[1] === 'w' ? 1 : -1) * clampScore(l))
  const mine = (i: number) => (g.color === 'w' ? forWhite[i] : -forWhite[i])
  const moves: MoveReview[] = []
  let accSum = 0
  for (let i = 0; i < g.moves.length; i++) {
    const mover = fens[i].split(' ')[1]
    if (mover !== g.color) continue
    const before = mine(i)
    const after = mine(i + 1)
    const playedBest = best[i].uci && uci[i] === best[i].uci
    const loss = playedBest ? 0 : Math.max(0, before - after)
    let bestSan = ''
    if (best[i].uci) { try { bestSan = new Chess(fens[i]).move({ from: best[i].uci.slice(0, 2), to: best[i].uci.slice(2, 4), promotion: best[i].uci[4] ?? 'q' }).san } catch { bestSan = '' } }
    moves.push({ ply: i, before, after, loss, grade: gradeOf(loss).id, best: best[i].uci, bestSan })
    // Per-move accuracy from the drop in winning chances (the formula Lichess publishes).
    const drop = Math.max(0, (winChance(before) - winChance(after)) * 100)
    accSum += Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669))
  }
  return { moves, accuracy: moves.length ? Math.round(accSum / moves.length) : 0, evals: forWhite }
}
