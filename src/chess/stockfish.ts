import { Chess } from 'chess.js'
// Stockfish 19 (lite, single-threaded WASM) running in a Web Worker. GPLv3, see /engine/COPYING.txt.
// One request at a time; a newer request cancels the one in flight.

export interface Line { uci: string; cp: number; mate: number | null; pv: string[] }

let worker: Worker | null = null
let broken = false
let ready: Promise<void> | null = null
let listener: ((line: string) => void) | null = null
let chain: Promise<unknown> = Promise.resolve()

function boot(): Promise<void> {
  if (ready) return ready
  worker = new Worker('/engine/stockfish-19-lite-single.js')
  worker.onmessage = (e) => listener?.(String(e.data))
  worker.onerror = () => { broken = true }
  ready = new Promise((resolve) => {
    listener = (l) => { if (l === 'uciok') { worker!.postMessage('isready') } else if (l === 'readyok') { listener = null; resolve() } }
    worker!.postMessage('uci')
  })
  return ready
}

/** Score from the side to move's point of view, in centipawns (mates become ±100000). */
export function score(l: Line): number {
  if (l.mate !== null) return l.mate > 0 ? 100000 - l.mate : -100000 - l.mate
  return l.cp
}

/** Resolves to null if the engine has not answered in time, so the game never hangs. */
function within<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))])
}

export function analyse(fen: string, opts: { depth?: number; multipv?: number; skill?: number; movetime?: number; searchmoves?: string[] } = {}): Promise<Line[]> {
  const run = async () => {
    if (broken) throw new Error('engine unavailable')
    if ((await within(boot(), 10000)) === null) { broken = true; throw new Error('engine did not start') }
    const w = worker!
    const multipv = opts.multipv ?? 1
    w.postMessage('stop')
    w.postMessage(`setoption name Skill Level value ${opts.skill ?? 20}`)
    w.postMessage(`setoption name MultiPV value ${multipv}`)
    w.postMessage('isready')
    await new Promise<void>((r) => { listener = (l) => { if (l === 'readyok') r() } })
    const lines = new Map<number, Line>()
    return new Promise<Line[]>((resolve) => {
      listener = (l) => {
        if (l.startsWith('info') && l.includes(' pv ')) {
          const m = l.match(/ multipv (\d+)/)
          const k = m ? Number(m[1]) : 1
          const cp = l.match(/ score cp (-?\d+)/)
          const mate = l.match(/ score mate (-?\d+)/)
          const pv = l.split(' pv ')[1].trim().split(' ')
          lines.set(k, { uci: pv[0], cp: cp ? Number(cp[1]) : 0, mate: mate ? Number(mate[1]) : null, pv })
        } else if (l.startsWith('bestmove')) {
          listener = null
          const out = [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v)
          if (!out.length) { const bm = l.split(' ')[1]; if (bm && bm !== '(none)') out.push({ uci: bm, cp: 0, mate: null, pv: [bm] }) }
          resolve(out)
        }
      }
      w.postMessage(`position fen ${fen}`)
      w.postMessage(`go depth ${opts.depth ?? 12} movetime ${opts.movetime ?? 1500}${opts.searchmoves?.length ? ` searchmoves ${opts.searchmoves.join(' ')}` : ''}`)
    })
  }
  const p = chain.then(run, run)
  chain = p.catch(() => undefined)
  return p
}

export interface Level { id: number; name: string; about: string; rating: number; depth: number; multipv: number; slack: number; blunder: number }

/** Five opponents. Weaker ones pick among near-best moves and sometimes slip, like a human at that level. */
export const LEVELS: Level[] = [
  { id: 0, name: 'Pawn', rating: 400, about: 'Brand new to chess', depth: 2, multipv: 8, slack: 400, blunder: 0.25 },
  { id: 1, name: 'Knight', rating: 800, about: 'Knows the moves, still learning', depth: 4, multipv: 6, slack: 180, blunder: 0.12 },
  { id: 2, name: 'Bishop', rating: 1100, about: 'Solid club player', depth: 6, multipv: 4, slack: 80, blunder: 0.05 },
  { id: 3, name: 'Rook', rating: 1500, about: 'Strong club player', depth: 10, multipv: 3, slack: 30, blunder: 0 },
  { id: 4, name: 'Queen', rating: 2000, about: 'Very strong. Good luck', depth: 16, multipv: 1, slack: 0, blunder: 0 },
]

/** A quick move without the engine: mate if possible, else the biggest safe-looking capture, else any move. */
function fallbackMove(fen: string): string | null {
  const c = new Chess(fen)
  const moves = c.moves({ verbose: true })
  if (!moves.length) return null
  const val: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
  const mate = moves.find((m) => m.san.includes('#'))
  const pick = mate ?? [...moves].sort((x, y) => (val[y.captured ?? 'k'] ?? 0) - (val[x.captured ?? 'k'] ?? 0) + (Math.random() - 0.5))[0]
  return pick.from + pick.to + (pick.promotion ?? '')
}

export async function engineMove(fen: string, level: Level): Promise<string | null> {
  let lines: Line[] | null = null
  try { lines = await within(analyse(fen, { depth: level.depth, multipv: level.multipv, movetime: level.id >= 3 ? 900 : 400 }), 4000) } catch { lines = null }
  if (!lines || !lines.length) return fallbackMove(fen)
  if (Math.random() < level.blunder) return lines[Math.floor(Math.random() * lines.length)].uci
  const best = score(lines[0])
  const ok = lines.filter((l) => best - score(l) <= level.slack)
  return ok[Math.floor(Math.random() * ok.length)].uci
}

/** Elo, as chess sites use it: beating a stronger opponent gains more than beating a weaker one. */
export function eloChange(me: number, opp: number, score: 0 | 0.5 | 1, k: number): number {
  const expected = 1 / (1 + 10 ** ((opp - me) / 400))
  return Math.round(k * (score - expected))
}
