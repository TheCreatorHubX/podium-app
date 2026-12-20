import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { Character } from '../components/Characters'
import Confetti from '../components/Confetti'
import Board, { type Arrow, type Highlight } from '../chess/Board'
import { Chess, type Color } from '../chess/engine'
import { analyse, eloChange, engineMove, LEVELS, score, type Line } from '../chess/stockfish'
import type { Tone } from '../chess/Board'
import { spotStructure } from '../chess/structures'
import { listGames, saveGame, words } from '../chess/games'
import { useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'

type Mode = 'solo' | 'guided' | 'wheels'
interface Saved { mode: Mode; level: number; color: Color; moves: string[]; fen: string; clock?: { w: number; b: number } }
const START_MS = 10 * 60 * 1000
const fmt = (ms: number) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }
const KEY = 'podium:game'

// eslint-disable-next-line react-refresh/only-export-components
export function savedGame(): Saved | null {
  try { const g = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return g && Array.isArray(g.moves) ? g : null } catch { return null }
}
const save = (g: Saved | null) => { if (g) localStorage.setItem(KEY, JSON.stringify(g)); else localStorage.removeItem(KEY) }

const pov = (l: Line) => Math.max(-2000, Math.min(2000, score(l)))
/** Rough winning chance for the side the score belongs to, 0 to 1. */
const winChance = (cp: number) => 1 / (1 + Math.exp(-0.00368 * cp))

const GRADES = [
  { max: 15, label: 'Best move', tone: 'var(--teal)' },
  { max: 50, label: 'Good move', tone: 'var(--teal)' },
  { max: 120, label: 'Inaccuracy', tone: 'var(--amber)' },
  { max: 280, label: 'Mistake', tone: '#ff9f5a' },
  { max: Infinity, label: 'Blunder', tone: '#ff8a8c' },
]
const IDEA_TONES: Arrow['tone'][] = ['good', 'key', 'soft']
const IDEA_COLORS = ['#2EC4B6', '#FBB000', '#FFF6E8']

export default function ChessPlay() {
  const nav = useNavigate()
  const resume = useMemo(() => savedGame(), [])
  const [setup, setSetup] = useState<{ mode: Mode; level: number; color: Color | 'r' }>({ mode: resume?.mode ?? 'wheels', level: resume?.level ?? 1, color: 'w' })
  const [game, setGame] = useState<Saved | null>(resume)
  const [round, setRound] = useState(0)
  const pastGames = useMemo(() => listGames().length, [])

  const start = () => {
    const color: Color = setup.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : setup.color
    const g: Saved = { mode: setup.mode, level: setup.level, color, moves: [], fen: new Chess().fen(), clock: { w: START_MS, b: START_MS } }
    save(g); setGame(g); setRound((r) => r + 1)
    track('game_started', { mode: g.mode, level: g.level, color })
  }

  if (game) return <Game key={round} initial={game} onExit={() => nav('/chess')} onNew={() => { save(null); setGame(null) }} onReview={(id) => nav(`/chess/games/${id}`)} />

  return (
    <div className="screen">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => nav('/chess')} aria-label="Close" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div className="eyebrow">Play a game</div>
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <Character id="ayo" size={84} />
        <div className="bubble"><strong>Fancy a game?</strong> Pick how you want to play and how strong I should be.</div>
      </div>

      <div className="eyebrow" style={{ marginTop: 4 }}>How to play</div>
      {([
        ['wheels', 'With training wheels', 'I show you my three best ideas before each move and grade every move. Practice only: your rating does not change.'],
        ['guided', 'Guided', 'You choose the piece. Tap it and its moves light up green, amber or red by how good they are. Rated at half weight.'],
        ['solo', 'On my own', 'Just you and the board. No help until the game ends. Fully rated.'],
      ] as const).map(([id, title, sub]) => (
        <button key={id} className={`option ${setup.mode === id ? 'selected' : ''}`} onClick={() => setSetup({ ...setup, mode: id })} style={{ textAlign: 'left' }}>
          <div style={{ fontWeight: 800 }}>{title}</div>
          <div className="small muted" style={{ fontWeight: 500, marginTop: 4 }}>{sub}</div>
        </button>
      ))}

      <div className="eyebrow" style={{ marginTop: 4 }}>Opponent</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {LEVELS.map((l) => (
          <button key={l.id} className={`option ${setup.level === l.id ? 'selected' : ''}`} onClick={() => setSetup({ ...setup, level: l.id })} style={{ textAlign: 'left', padding: '12px 14px', gridColumn: l.id === 4 ? 'span 2' : undefined }}>
            <div style={{ fontWeight: 800 }}>{l.name} <span className="small muted" style={{ fontWeight: 600 }}>· {l.rating}</span></div>
            <div className="small muted" style={{ fontWeight: 500 }}>{l.about}</div>
          </button>
        ))}
      </div>

      <div className="eyebrow" style={{ marginTop: 4 }}>You play</div>
      <div style={{ display: 'flex', gap: 8 }}>
        {([['w', 'White'], ['b', 'Black'], ['r', 'Random']] as const).map(([id, label]) => (
          <button key={id} className={`option ${setup.color === id ? 'selected' : ''}`} onClick={() => setSetup({ ...setup, color: id })} style={{ flex: 1, textAlign: 'center' }}>{label}</button>
        ))}
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 8 }}>
        <button className="btn" onClick={() => { sfx.unlock(); start() }}>Start the game</button>
        {pastGames > 0 && <button className="btn ghost" style={{ marginTop: 10 }} onClick={() => nav('/chess/games')}>Your games ({pastGames})</button>}
      </div>
    </div>
  )
}

function Game({ initial, onExit, onNew, onReview }: { initial: Saved; onExit: () => void; onNew: () => void; onReview: (id: string) => void }) {
  const { state, practice, update } = useStore()
  const level = LEVELS[initial.level]
  const wheels = initial.mode === 'wheels'
  const guided = initial.mode === 'guided'
  const assisted = wheels || guided
  /** Looking back through the game: how many moves to show (null = the live position). */
  const [view, setView] = useState<number | null>(null)
  const [tones, setTones] = useState<{ sq: string; map: Record<string, Tone>; note: string } | null>(null)
  const me = initial.color
  const game = useRef<Chess>(null as unknown as Chess)
  if (!game.current) { const c = new Chess(); initial.moves.forEach((m) => c.move(m)); game.current = c }
  const [fen, setFen] = useState(game.current.fen())
  const [last, setLast] = useState<[string, string] | null>(() => { const h = game.current.history({ verbose: true }); const m = h[h.length - 1]; return m ? [m.from, m.to] : null })
  const [thinking, setThinking] = useState(false)
  const [ideas, setIdeas] = useState<Line[] | null>(null)
  const [showIdeas, setShowIdeas] = useState(true)
  const [grade, setGrade] = useState<{ label: string; tone: string; better?: string } | null>(null)
  const [evalCp, setEvalCp] = useState<number | null>(null) // from my side
  const [over, setOver] = useState<null | { result: 'won' | 'lost' | 'drawn'; why: string; xp: number; id: string; elo?: { before: number; change: number } }>(null)
  const [confirmResign, setConfirmResign] = useState(false)
  const alive = useRef(true)
  // Ten minutes each. The clock of the side to move runs; it pauses while you are away from the game.
  const clockRef = useRef(initial.clock ?? { w: START_MS, b: START_MS })
  const turnStart = useRef(Date.now())
  const [clock, setClock] = useState(clockRef.current)
  const [now, setNow] = useState(() => Date.now())
  const spend = () => {
    const mover = game.current.turn() === 'w' ? 'b' : 'w' // called right after a move
    const t = Date.now()
    clockRef.current = { ...clockRef.current, [mover]: clockRef.current[mover] - (t - turnStart.current) }
    turnStart.current = t
    setClock(clockRef.current)
  }
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const persist = () => save({ ...initial, moves: game.current.history(), fen: game.current.fen(), clock: clockRef.current })

  const sound = (m: { captured?: string; san: string }) => {
    if (m.captured) sfx.pieceCapture(); else sfx.pieceMove()
    if (m.san.includes('+') || m.san.includes('#')) setTimeout(sfx.check, 120)
  }

  const finish = useCallback((result: 'won' | 'lost' | 'drawn', why: string) => {
    const c = game.current
    const myMoves = c.history().length / 2
    const base = result === 'won' ? (wheels ? 15 : 20) + level.id * 5 : result === 'drawn' ? 10 : 5
    const xp = myMoves >= 8 || result === 'won' ? base : 0
    save(null)
    const id = `g${Date.now().toString(36)}`
    const st = spotStructure(c.fen())
    // Rated: On my own fully, Guided at half weight, Training wheels not at all. Games of under 4 moves don't count.
    let elo: { before: number; change: number } | undefined
    if (!wheels && c.history().length >= 4) {
      const ch = state.chess
      const before = ch.elo ?? (ch.level === 'new' ? 400 : ch.level === 'rated' && ch.startRating ? Math.max(400, Math.min(2000, ch.startRating)) : 800)
      const k = (ch.eloGames < 20 ? 40 : 20) * (guided ? 0.5 : 1)
      elo = { before, change: eloChange(before, level.rating, result === 'won' ? 1 : result === 'drawn' ? 0.5 : 0, k) }
    }
    if (c.history().length >= 2) saveGame({ id, at: Date.now(), mode: initial.mode, level: initial.level, color: me, result, why, moves: c.history(), structure: st?.title, elo })
    setOver({ result, why, xp, id, elo })
    setIdeas(null); setTones(null)
    const bump = (s: Parameters<NonNullable<Parameters<typeof practice>[1]>>[0]) => {
      const g = s.chess.games
      const rated = elo ? { elo: elo.before + elo.change, eloGames: s.chess.eloGames + 1 } : {}
      return { ...s, chess: { ...s.chess, ...rated, games: { played: g.played + 1, won: g.won + (result === 'won' ? 1 : 0), drawn: g.drawn + (result === 'drawn' ? 1 : 0), lost: g.lost + (result === 'lost' ? 1 : 0) } } }
    }
    if (xp > 0) practice(xp, bump); else update(bump)
    track('game_finished', { result, why, mode: initial.mode, level: initial.level, moves: c.history().length })
    if (result === 'won') setTimeout(sfx.fanfare, 300); else if (result === 'lost') setTimeout(sfx.deflate, 200)
  }, [initial.level, initial.mode, level.id, level.rating, practice, update, wheels, guided, me, state.chess])

  const checkEnd = useCallback((): boolean => {
    const c = game.current
    if (!c.isGameOver()) return false
    if (c.isCheckmate()) finish(c.turn() === me ? 'lost' : 'won', 'Checkmate')
    else if (c.isStalemate()) finish('drawn', 'Stalemate: no legal moves, but no check')
    else if (c.isThreefoldRepetition()) finish('drawn', 'The same position three times')
    else if (c.isInsufficientMaterial()) finish('drawn', 'Not enough pieces left to mate')
    else finish('drawn', 'Fifty moves without a capture or pawn move')
    return true
  }, [finish, me])

  /** My turn: in training-wheels mode, fetch Ayọ̀'s three best ideas. */
  const think = useCallback(async () => {
    if (!assisted) return
    const f = game.current.fen()
    let lines: Line[] = []
    try { lines = await analyse(f, { depth: 12, multipv: wheels ? 3 : 1, movetime: wheels ? 1200 : 800 }) } catch { return }
    if (!alive.current || game.current.fen() !== f) return
    setIdeas(lines)
    if (lines[0]) setEvalCp(pov(lines[0]))
  }, [assisted, wheels])

  const reply = useCallback(async () => {
    setThinking(true)
    const f = game.current.fen()
    const [uci] = await Promise.all([engineMove(f, level), new Promise((r) => setTimeout(r, 250))])
    if (!alive.current || game.current.fen() !== f) return
    setThinking(false)
    if (!uci) return
    const m = game.current.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] ?? 'q' })
    spend()
    sound(m)
    setFen(game.current.fen())
    setLast([m.from, m.to])
    persist()
    if (!checkEnd()) think()
  }, [level, checkEnd, think]) // eslint-disable-line react-hooks/exhaustive-deps

  // On open: whoever's turn it is gets going.
  useEffect(() => {
    if (checkEnd()) return
    if (game.current.turn() !== me) reply(); else think()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (over) return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      const side = game.current.turn()
      const left = clockRef.current[side] - (t - turnStart.current)
      if (left <= 0) {
        clockRef.current = { ...clockRef.current, [side]: 0 }
        setClock(clockRef.current)
        finish(side === me ? 'lost' : 'won', side === me ? 'Your clock ran out' : 'Ayọ̀’s clock ran out')
      } else if (side === me && left < 10500 && Math.floor(left / 1000) !== Math.floor((left + 250) / 1000)) sfx.clockTick()
    }, 250)
    return () => clearInterval(id)
  }, [over, finish, me])

  const legalFor = useCallback((sq: string) => {
    if (thinking || over || game.current.turn() !== me) return []
    return game.current.moves({ square: sq as never, verbose: true }).map((m) => m.to)
  }, [thinking, over, me])

  const onMove = async (from: string, to: string) => {
    const c = game.current
    const before = c.fen()
    const best = ideas
    let m
    try { m = c.move({ from, to, promotion: 'q' }) } catch { return }
    spend()
    sound(m)
    setFen(c.fen())
    setLast([m.from, m.to])
    setIdeas(null)
    setTones(null)
    setGrade(null)
    persist()
    if (checkEnd()) return
    if (assisted && best?.length) {
      setThinking(true)
      let after: Line[] = []
      try { after = await analyse(c.fen(), { depth: 10, multipv: 1, movetime: 500 }) } catch { after = [] }
      if (!alive.current) return
      const mine = after[0] ? -pov(after[0]) : pov(best[0])
      const played = `${from}${to}`
      const loss = best[0].uci.startsWith(played) ? 0 : Math.max(0, pov(best[0]) - mine)
      const g = GRADES.find((x) => loss <= x.max)!
      setGrade({ label: g.label, tone: g.tone, better: loss > 50 ? words(before, best[0].uci) : undefined })
      setEvalCp(mine)
      if (loss > 120) sfx.wrong(); else if (loss <= 15) sfx.correct()
    }
    reply()
  }

  const undo = () => {
    const c = game.current
    if (thinking || over) return
    if (c.history().length < 2 && c.turn() === me) return
    c.undo(); if (c.turn() !== me) c.undo()
    turnStart.current = Date.now()
    setFen(c.fen())
    const h = c.history({ verbose: true }); const lm = h[h.length - 1]
    setLast(lm ? [lm.from, lm.to] : null)
    setGrade(null); setIdeas(null)
    persist()
    think()
  }

  /** Guided: when you pick up a piece, grade each of its moves against the best move on the board. */
  const onSelect = async (sq: string | null) => {
    if (!guided || !sq) { setTones(null); return }
    const g = game.current
    if (g.turn() !== me || thinking || over) return
    const f = g.fen()
    const mine = g.moves({ square: sq as never, verbose: true })
    if (!mine.length) { setTones(null); return }
    setTones({ sq, map: {}, note: 'Ayọ̀ is looking at this piece…' })
    let lines: Line[] = []
    try { lines = await analyse(f, { depth: 10, multipv: mine.length, movetime: 700, searchmoves: mine.map((m) => m.from + m.to + (m.promotion ?? '')) }) } catch { setTones(null); return }
    if (!alive.current || game.current.fen() !== f) return
    const top = ideas?.[0] ? pov(ideas[0]) : lines[0] ? pov(lines[0]) : 0
    const map: Record<string, Tone> = {}
    for (const l of lines) {
      const loss = top - pov(l)
      map[l.uci.slice(2, 4)] = loss <= 40 ? 'good' : loss <= 150 ? 'key' : 'bad'
    }
    const bestHere = lines[0] ? top - pov(lines[0]) : 999
    const note = bestHere <= 40 ? 'Green moves are strong. Amber is playable. Red loses something.'
      : bestHere <= 150 ? 'This piece has no great move. Something else on the board is better.'
      : 'Careful: every move with this piece costs you. Look at another piece.'
    setTones((t) => (t && t.sq === sq ? { sq, map, note } : t))
  }

  const c = useMemo(() => new Chess(fen), [fen])
  // Every position so far, for the back/forward arrows. Rebuilt when the live position changes.
  const past = useMemo(() => {
    const r = new Chess(); const fens = [r.fen()]; const lm: ([string, string] | null)[] = [null]
    for (const m of game.current.history()) { const x = r.move(m); fens.push(r.fen()); lm.push([x.from, x.to]) }
    return { fens, lm }
  }, [fen]) // eslint-disable-line react-hooks/exhaustive-deps
  const viewing = view !== null && view < past.fens.length - 1
  const step = (d: number) => {
    const end = past.fens.length - 1
    const cur = view ?? end
    const next = Math.max(0, Math.min(end, cur + d))
    setView(next >= end ? null : next)
    if (next !== cur) sfx.pieceMove()
  }
  const plies = (Number(fen.split(' ')[5]) - 1) * 2 + (fen.split(' ')[1] === 'b' ? 1 : 0)
  const myTurn = c.turn() === me && !over
  const highlights: Highlight[] = []
  if (c.inCheck()) {
    const k = c.board().flat().find((p) => p && p.type === 'k' && p.color === c.turn())
    if (k) highlights.push({ sq: k.square, tone: 'bad' })
  }
  const arrows: Arrow[] = myTurn && wheels && showIdeas && ideas ? ideas.map((l, i) => ({ from: l.uci.slice(0, 2), to: l.uci.slice(2, 4), tone: IDEA_TONES[i] })) : []
  const bar = evalCp === null ? 0.5 : winChance(evalCp)
  const structure = useMemo(() => (plies >= 12 ? spotStructure(fen) : null), [fen, plies])
  const live = (side: Color) => (over || c.turn() !== side ? clock[side] : clock[side] - (now - turnStart.current))
  const Clock = ({ side }: { side: Color }) => {
    const ms = live(side)
    const running = !over && c.turn() === side
    return <span className={`clock ${running ? 'on' : ''} ${ms < 30000 ? 'low' : ''}`}>{fmt(ms)}</span>
  }

  return (
    <div className="screen" style={{ gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={onExit} aria-label="Leave the game (it is saved)" style={{ background: 'none', border: 'none', width: 44, height: 44, flex: 'none' }}><CloseIcon /></button>
        <Character id="ayo" size={46} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800 }}>Ayọ̀ · {level.name}</div>
          <div className="small muted">{thinking ? 'Thinking…' : over ? 'Game over' : myTurn ? 'Your move' : ' '}</div>
        </div>
        <Clock side={me === 'w' ? 'b' : 'w'} />
      </div>

      {assisted && (
        <div className="eval-bar" aria-label="Who is better">
          <div style={{ width: `${bar * 100}%` }} />
          <span>{evalCp === null ? 'Even' : Math.abs(evalCp) >= 1500 ? (evalCp > 0 ? 'You can force mate' : 'Ayọ̀ can force mate') : Math.abs(evalCp) < 40 ? 'About even' : evalCp > 0 ? `You are ahead by ${(evalCp / 100).toFixed(1)} pawns` : `Ayọ̀ is ahead by ${(-evalCp / 100).toFixed(1)} pawns`}</span>
        </div>
      )}

      <Board fen={viewing ? past.fens[view!] : fen} flip={me === 'b'} movable={myTurn && !thinking && !viewing ? me : null} legalFor={legalFor} onMove={onMove} lastMove={viewing ? past.lm[view!] : last} highlights={viewing ? [] : highlights} arrows={viewing ? [] : arrows} onSelect={guided ? onSelect : undefined} targetTones={tones?.map} />

      <div className="game-nav">
        <button className="btn ghost" aria-label="Start of the game" onClick={() => { setView(0); sfx.pieceMove() }} disabled={past.fens.length < 2 || view === 0}>⏮</button>
        <button className="btn ghost" aria-label="One move back" onClick={() => step(-1)} disabled={past.fens.length < 2 || view === 0}>◀</button>
        <span className="small" style={{ flex: 1, textAlign: 'center', fontWeight: 700, color: viewing ? 'var(--amber)' : 'var(--text-4)' }}>
          {viewing ? `Looking back · move ${Math.ceil(view! / 2)} of ${Math.ceil((past.fens.length - 1) / 2)}` : `Move ${Math.max(1, Math.ceil((past.fens.length - 1) / 2))}`}
        </span>
        <button className="btn ghost" aria-label="One move forward" onClick={() => step(1)} disabled={!viewing}>▶</button>
        <button className="btn ghost" aria-label="Back to the live game" onClick={() => setView(null)} disabled={!viewing} style={viewing ? { borderColor: 'var(--amber)', color: 'var(--amber)' } : undefined}>⏭</button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <span className="small muted">{wheels ? 'Training wheels' : guided ? 'Guided' : 'On my own'} · {me === 'w' ? 'You are White' : 'You are Black'}</span>
        <Clock side={me} />
      </div>

      {structure && (assisted || over) && (
        <div className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4, borderColor: 'rgba(251,176,0,.35)' }}>
          <div className="eyebrow">Ayọ̀ spots a structure from the book</div>
          <div style={{ fontWeight: 800 }}>{structure.title} <span className="small muted" style={{ fontWeight: 500 }}>· {structure.summary}</span></div>
          {over && structure.lessonId && <a className="small" href={`/lesson/${structure.lessonId}`}>Study this structure</a>}
        </div>
      )}

      {guided && !over && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 14 }}>
          {grade && (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 900, color: grade.tone }}>{grade.label}</span>
              {grade.better && <span className="small muted">Better was: {grade.better}</span>}
            </div>
          )}
          <div className="eyebrow">Guided</div>
          <div className="small" style={{ color: 'var(--text-2)' }}>{!myTurn || thinking ? 'Waiting for Ayọ̀’s move…' : tones ? tones.note : 'Pick a piece you want to move. Its moves will light up green, amber or red.'}</div>
        </div>
      )}

      {wheels && !over && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14 }}>
          {grade && (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 900, color: grade.tone }}>{grade.label}</span>
              {grade.better && <span className="small muted">Better was: {grade.better}</span>}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="eyebrow">Ayọ̀’s ideas</div>
            <button className="chip" style={{ fontSize: 12, padding: '6px 10px', boxShadow: 'none' }} onClick={() => setShowIdeas((v) => !v)}>{showIdeas ? 'Hide' : 'Show'}</button>
          </div>
          {!myTurn || thinking ? <div className="small muted">Waiting for Ayọ̀’s move…</div>
            : !ideas ? <div className="small muted">Looking at the position…</div>
            : !showIdeas ? <div className="small muted">Hidden. Find your own move first, then peek.</div>
            : ideas.map((l, i) => (
              <div key={l.uci} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: IDEA_COLORS[i], flex: 'none' }} />
                <span style={{ flex: 1, fontWeight: i === 0 ? 800 : 600 }}>{words(fen, l.uci)}</span>
                <span className="small muted">{i === 0 ? 'Best' : pov(ideas[0]) - pov(l) < 40 ? 'Also good' : 'OK'}</span>
              </div>
            ))}
        </div>
      )}

      {!over && (
        <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
          {wheels && <button className="btn ghost" style={{ flex: 1 }} onClick={undo} disabled={thinking || plies < 2}>Take back</button>}
          <button className="btn ghost" style={{ flex: 1 }} onClick={() => setConfirmResign(true)}>Resign</button>
        </div>
      )}

      {confirmResign && !over && (
        <div className="modal-bg" onClick={() => setConfirmResign(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="display" style={{ fontSize: 24 }}>Resign this game?</h2>
            <p className="muted small" style={{ margin: 0 }}>It counts as a loss. You can also just leave: the game is saved.</p>
            <button className="btn red" onClick={() => { setConfirmResign(false); finish('lost', 'You resigned') }}>Resign</button>
            <button className="btn ghost" onClick={() => setConfirmResign(false)}>Keep playing</button>
          </div>
        </div>
      )}

      {over && (
        <div className={`feedback ${over.result === 'lost' ? 'bad' : 'good'}`}>
          {over.result === 'won' && <Confetti count={60} />}
          <div className="display" style={{ fontSize: 28, color: over.result === 'lost' ? '#ff8a8c' : 'var(--teal)' }}>{over.result === 'won' ? 'You won!' : over.result === 'drawn' ? 'A draw' : 'Ayọ̀ wins this one'}</div>
          <p style={{ margin: 0, color: 'var(--text-2)' }}>{over.why}.{over.xp ? ` +${over.xp} XP` : ' Play at least 8 moves to earn XP.'}</p>
          {over.elo
            ? <div style={{ fontWeight: 800 }}>Podium rating {over.elo.before + over.elo.change} <span style={{ color: over.elo.change >= 0 ? 'var(--teal)' : '#ff8a8c' }}>({over.elo.change >= 0 ? '+' : ''}{over.elo.change})</span></div>
            : <div className="small muted">{wheels ? 'Training-wheels games are practice and don’t change your rating.' : 'Too short to be rated.'}</div>}
          {game.current.history().length >= 2 && <button className="btn" onClick={() => onReview(over.id)}>Review this game with Ayọ̀</button>}
          <button className="btn teal" onClick={onNew}>Play again</button>
          <button className="btn ghost" onClick={onExit}>Back to the Board Room</button>
        </div>
      )}
    </div>
  )
}
