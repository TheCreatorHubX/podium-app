import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { Character } from '../components/Characters'
import Board, { type Arrow } from '../chess/Board'
import { CMoveEx } from '../chess/ChessExercises'
import { getGame, GRADES, positions, reviewGame, saveGame, winChance, words, type GameRecord, type MoveReview } from '../chess/games'
import { LEVELS } from '../chess/stockfish'
import type { ExResult } from '../components/Exercises'
import type { Exercise } from '../content/types'
import { useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'

const pawns = (cp: number) => `${cp > 0 ? '+' : ''}${(cp / 100).toFixed(1)}`

function EvalGraph({ evals, flip, at, onPick }: { evals: number[]; flip: boolean; at: number; onPick: (i: number) => void }) {
  const w = 320, h = 70
  const n = Math.max(1, evals.length - 1)
  const y = (cp: number) => h - winChance(flip ? -cp : cp) * h
  const pts = evals.map((e, i) => `${(i / n) * w},${y(e)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 70, display: 'block', borderRadius: 10, background: '#2a0c08', cursor: 'pointer' }}
      onClick={(e) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); onPick(Math.round(((e.clientX - r.left) / r.width) * n)) }} aria-label="Who was better across the game">
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill="#f3e4c8" opacity="0.9" />
      <line x1="0" x2={w} y1={h / 2} y2={h / 2} stroke="#9b3b32" strokeDasharray="3 4" />
      <line x1={(at / n) * w} x2={(at / n) * w} y1="0" y2={h} stroke="#FBB000" strokeWidth="2" />
    </svg>
  )
}

export default function ChessReview() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { practice } = useStore()
  const [g, setG] = useState<GameRecord | undefined>(() => getGame(id))
  const { fens, uci } = useMemo(() => positions(g?.moves ?? []), [g])
  const [ply, setPly] = useState(0) // number of moves played on the board
  const [busy, setBusy] = useState<null | [number, number]>(null)
  const [auto, setAuto] = useState(false)
  const [drill, setDrill] = useState<null | { i: number; result: ExResult | null; right: number }>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [err, setErr] = useState(false)
  const [better, setBetter] = useState(false) // show the position before your move, with the better move

  const byPly = useMemo(() => new Map((g?.review?.moves ?? []).map((m) => [m.ply, m])), [g])
  const misses = useMemo(() => (g?.review?.moves ?? []).filter((m) => (m.grade === 'mistake' || m.grade === 'blunder') && m.bestSan), [g])

  useEffect(() => {
    if (!auto) return
    if (ply >= fens.length - 1) { setAuto(false); return }
    const t = setTimeout(() => { setPly((p) => p + 1); sfx.pieceMove() }, 900)
    return () => clearTimeout(t)
  }, [auto, ply, fens.length])

  useEffect(() => { listRef.current?.querySelector('.mv.on')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [ply])

  if (!g) return <div className="screen"><p>That game is not on this device.</p><button className="btn" onClick={() => nav('/chess/games')}>Your games</button></div>

  const runReview = async () => {
    setErr(false)
    setBusy([0, fens.length])
    try {
      const review = await reviewGame(g, (d, t) => setBusy([d, t]))
      const next = { ...g, review }
      saveGame(next); setG(next)
      track('game_reviewed', { accuracy: review.accuracy, moves: g.moves.length })
      sfx.unlock()
    } catch {
      setErr(true)
    }
    setBusy(null)
  }

  const go = (p: number) => { setAuto(false); setBetter(false); setPly(Math.max(0, Math.min(fens.length - 1, p))) }
  const lastPly = ply - 1 // the move that led to this position
  const rev: MoveReview | undefined = lastPly >= 0 ? byPly.get(lastPly) : undefined
  const grade = rev ? GRADES.find((x) => x.id === rev.grade)! : null
  const bad = !!rev && rev.grade !== 'best' && rev.grade !== 'good' && !!rev.best && rev.best !== uci[lastPly]
  const arrows: Arrow[] = []
  if (bad && better) {
    arrows.push({ from: uci[lastPly].slice(0, 2), to: uci[lastPly].slice(2, 4), tone: 'bad' })
    arrows.push({ from: rev!.best.slice(0, 2), to: rev!.best.slice(2, 4), tone: 'good' })
  }
  const last: [string, string] | null = lastPly >= 0 ? [uci[lastPly].slice(0, 2), uci[lastPly].slice(2, 4)] : null
  const counts = GRADES.map((gr) => ({ ...gr, n: (g.review?.moves ?? []).filter((m) => m.grade === gr.id).length }))

  // ----- Learn from your mistakes -----
  if (drill) {
    const m = misses[drill.i]
    const fen = fens[m.ply]
    const ex = {
      type: 'c-move', character: 'ayo',
      prompt: `Move ${Math.floor(m.ply / 2) + 1}. In the game you played ${words(fen, uci[m.ply])} (the red arrow). There was something better. Find it.`,
      pos: { fen, flip: g.color === 'b', arrows: `${uci[m.ply].slice(0, 4)}:bad`, marks: `${uci[m.ply].slice(0, 2)}:bad` }, solution: [m.bestSan],
      explain: `${words(fen, m.best)} keeps you at ${pawns(m.before)}. Your move dropped it to ${pawns(m.after)}.`,
    } as unknown as Extract<Exercise, { type: 'c-move' }>
    const done = drill.i >= misses.length - 1
    return (
      <div className="screen">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setDrill(null)} aria-label="Back to the review" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
          <div style={{ flex: 1 }}>
            <div className="eyebrow">Learn from your mistakes</div>
            <div className="progress" style={{ marginTop: 6 }}><div style={{ width: `${((drill.i + (drill.result ? 1 : 0)) / misses.length) * 100}%` }} /></div>
          </div>
          <span className="small muted">{drill.i + 1}/{misses.length}</span>
        </div>
        <div key={drill.i} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <CMoveEx ex={ex} locked={!!drill.result} onResult={(r) => { setDrill({ ...drill, result: r, right: drill.right + (r.correct ? 1 : 0) }); if (r.correct) sfx.correct() }} />
        </div>
        {drill.result && (
          <div className={`feedback ${drill.result.correct ? 'good' : 'bad'}`}>
            <div className="display" style={{ fontSize: 24, color: drill.result.correct ? 'var(--teal)' : '#ff8a8c' }}>{drill.result.correct ? 'That’s the one' : drill.result.title ?? 'Here is the move'}</div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--text-2)' }}>{drill.result.detail}</p>
            {done
              ? <button className="btn teal" onClick={() => { const xp = 5 + drill.right * 2; practice(xp); setDrill(null); sfx.fanfare() }}>Finish · +{5 + drill.right * 2} XP</button>
              : <button className="btn" onClick={() => setDrill({ i: drill.i + 1, result: null, right: drill.right })}>Next mistake</button>}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="screen" style={{ gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => nav('/chess/games')} aria-label="Back to your games" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="eyebrow">Game review</div>
          <div style={{ fontWeight: 800 }}>{g.result === 'won' ? 'You won' : g.result === 'lost' ? 'You lost' : 'Draw'} vs Ayọ̀ · {LEVELS[g.level]?.name}</div>
          <div className="small muted">{g.why}{g.structure ? ` · ${g.structure}` : ''}</div>
        </div>
      </div>

      {!g.review && !busy && (
        <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="ayo" size={64} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="small" style={{ color: 'var(--text-2)' }}>I can go through every move you made, grade it, and show you the better move where there was one.</div>
            <button className="btn" style={{ height: 46 }} onClick={runReview}>Review my moves</button>
            {err && <div className="small" style={{ color: '#ff8a8c' }}>Ayọ̀ couldn’t start the engine on this device. Try again in a moment.</div>}
          </div>
        </div>
      )}
      {busy && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="small" style={{ fontWeight: 800 }}>Ayọ̀ is going through the game… {busy[0]}/{busy[1]}</div>
          <div className="ladder"><div style={{ width: `${(busy[0] / busy[1]) * 100}%` }} /></div>
        </div>
      )}
      {g.review && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div>
              <div className="eyebrow">Accuracy</div>
              <div className="display" style={{ fontSize: 40, lineHeight: 1 }}>{g.review.accuracy}%</div>
            </div>
            <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {counts.map((c) => <span key={c.id} className="small" style={{ fontWeight: 800, color: c.tone, background: '#2a0c08', borderRadius: 8, padding: '3px 8px' }}>{c.n} {c.label.replace(' move', '').toLowerCase()}{c.n === 1 || c.id === 'best' || c.id === 'good' ? '' : 's'}</span>)}
            </div>
          </div>
          <EvalGraph evals={g.review.evals} flip={g.color === 'b'} at={ply} onPick={go} />
          {misses.length > 0 && <button className="btn teal" style={{ height: 46 }} onClick={() => setDrill({ i: 0, result: null, right: 0 })}>Learn from your mistakes ({misses.length})</button>}
        </div>
      )}

      <Board fen={bad && better ? fens[lastPly] : fens[ply]} flip={g.color === 'b'} lastMove={bad && better ? null : last} arrows={arrows} />

      <div className="card" style={{ padding: 12, minHeight: 62, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {ply === 0 ? <div className="small muted">Start of the game. Use the arrows to step through it.</div>
          : (
            <>
              <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                <span className="small muted">Move {Math.floor(lastPly / 2) + 1}{lastPly % 2 ? '…' : '.'}</span>
                <span style={{ fontWeight: 800 }}>{fens[lastPly].split(' ')[1] === g.color ? 'You' : 'Ayọ̀'}: {words(fens[lastPly], uci[lastPly])}</span>
                {grade && <span style={{ fontWeight: 900, color: grade.tone }}>{grade.label}</span>}
              </div>
              {rev && rev.grade !== 'best' && rev.grade !== 'good' && <div className="small" style={{ color: 'var(--text-2)' }}>Better was <strong style={{ color: 'var(--teal)' }}>{words(fens[lastPly], rev.best)}</strong>. Your position went from {pawns(rev.before)} to {pawns(rev.after)}.</div>}
              {bad && <button className="chip" style={{ alignSelf: 'flex-start', fontSize: 12, padding: '6px 10px', boxShadow: 'none', marginTop: 4 }} onClick={() => setBetter((b) => !b)}>{better ? 'Back to the game' : 'Show me on the board'}</button>}
              {bad && better && <div className="small muted">Red: what you played. Green: what Ayọ̀ would play.</div>}
              {rev && (rev.grade === 'best' || rev.grade === 'good') && <div className="small muted">Position: {pawns(rev.after)} for you.</div>}
            </>
          )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
        {[['⏮', () => go(0), 'Start'], ['◀', () => go(ply - 1), 'Back'], [auto ? '❚❚' : '▶︎▶︎', () => setAuto((a) => !a), auto ? 'Pause' : 'Play'], ['▶', () => go(ply + 1), 'Forward'], ['⏭', () => go(fens.length - 1), 'End']].map(([icon, fn, label]) => (
          <button key={label as string} className="btn ghost" style={{ height: 48, padding: 0, fontSize: 18 }} onClick={fn as () => void} aria-label={label as string}>{icon as string}</button>
        ))}
      </div>

      <div ref={listRef} className="movelist">
        {g.moves.map((m, i) => {
          const r = byPly.get(i)
          const gr = r ? GRADES.find((x) => x.id === r.grade) : null
          return (
            <button key={i} className={`mv ${ply === i + 1 ? 'on' : ''}`} onClick={() => go(i + 1)}>
              {i % 2 === 0 && <span className="muted">{i / 2 + 1}.</span>}
              {gr && r!.grade !== 'best' && r!.grade !== 'good' && <span className="dot" style={{ background: gr.tone }} />}
              {m}
            </button>
          )
        })}
      </div>
    </div>
  )
}
